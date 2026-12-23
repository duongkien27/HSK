/* Luyện phát âm một từ: thu giọng → vẽ đường thanh điệu và nhận xét từng âm;
   nếu trình duyệt có nhận dạng giọng nói thì báo thêm "máy nghe ra chữ gì".
   Bản thu chỉ nằm trong bộ nhớ trang, không tải lên đâu cả. */
import { analyse, classify, resample, splitPinyin, spokenTones } from './core.js';

const VERSION = new URL(import.meta.url).search;
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
// Trên điện thoại, thu âm và nhận dạng tranh nhau micro nên phải tách làm hai lượt.
const MOBILE = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const TONE_NAMES = ['nhẹ', 'thanh 1', 'thanh 2', 'thanh 3', 'thanh 4'];
const TONE_TIPS = {
  1: 'giữ giọng cao và bằng từ đầu đến cuối', 2: 'bắt đầu ở giữa rồi kéo giọng lên cao',
  3: 'hạ giọng xuống thật thấp', 4: 'bắt đầu thật cao rồi hạ nhanh, dứt khoát',
};
const TONE_CURVES = { 0: null, 1: [0.86, 0.86, 0.86], 2: [0.42, 0.55, 0.92], 3: [0.3, 0.08, 0.42], 4: [0.95, 0.6, 0.1] };
const HALF_THIRD = [0.32, 0.14, 0.06]; // thanh 3 đứng trước âm khác chỉ hạ, không lên lại
const MIC = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 14.5a3.5 3.5 0 0 0 3.5-3.5V5a3.5 3.5 0 1 0-7 0v6a3.5 3.5 0 0 0 3.5 3.5Z"/><path d="M6 10.25a.9.9 0 0 0-1.8 0V11a7.8 7.8 0 0 0 6.9 7.75V21H8.6a.9.9 0 0 0 0 1.8h6.8a.9.9 0 0 0 0-1.8h-2.5v-2.25A7.8 7.8 0 0 0 19.8 11v-.75a.9.9 0 0 0-1.8 0V11a6 6 0 0 1-12 0v-.75Z"/></svg>';

let tables; // { valid, model, read } tải một lần
function loadTables() {
  const get = (f) => fetch(new URL(`./${f}${VERSION}`, import.meta.url)).then((r) => { if (!r.ok) throw new Error(f); return r.json(); });
  tables = tables || Promise.all([get('pinyin.json'), get('tones.json')]).then(([py, model]) => {
    const read = new Map();
    Object.entries(py).forEach(([s, tones]) => tones.forEach((chars) => { for (const c of chars) { if (!read.has(c)) read.set(c, new Set()); read.get(c).add(s); } }));
    return { valid: new Set(Object.keys(py)), model, read };
  }).catch((e) => { tables = null; throw e; });
  return tables;
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hanziOf = (s) => [...(s || '')].filter((c) => /[㐀-鿿]/.test(c));

let root, state = null;
const myPitch = []; // cao độ trung bình các lượt gần đây, để biết giọng cao hay trầm

function ensureRoot() {
  if (root) return root;
  root = document.createElement('div');
  root.className = 'modal-overlay';
  root.id = 'pronounceModal';
  root.innerHTML = `
    <div class="modal pr" role="dialog" aria-modal="true" aria-label="Luyện phát âm">
      <div class="pr-head"><span>Luyện phát âm</span><button type="button" class="icon-btn" data-a="close" aria-label="Đóng">✕</button></div>
      <div class="pr-word"></div>
      <div class="pr-chart"></div>
      <div class="pr-status" role="status" aria-live="polite"></div>
      <div class="pr-actions">
        <button type="button" class="pr-side" data-a="model">Nghe mẫu</button>
        <button type="button" class="pr-mic" data-a="mic" aria-label="Bấm để đọc">${MIC}</button>
        <button type="button" class="pr-side" data-a="mine" disabled>Nghe lại tôi</button>
      </div>
      <div class="pr-extra"></div>
      <p class="pr-note"></p>
    </div>`;
  document.body.append(root);
  root.addEventListener('click', (e) => {
    if (e.target === root) { close(); return; }
    const b = e.target.closest('[data-a]');
    if (!b || !state) return;
    ({ close, model: playModel, mic: toggleMic, mine: playMine, words: startWords })[b.dataset.a]();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && state) close(); });
  window.addEventListener('hashchange', () => { if (state) close(); });
  return root;
}
const $ = (s) => root.querySelector(s);

export async function openPronounce(word, { speak }) {
  ensureRoot();
  const s = state = { word, speak, mode: 'idle', results: null, heard: null, back: document.activeElement };
  root.classList.add('show');
  $('.pr-word').innerHTML = `<b class="hanzi">${esc(word.hanzi)}</b><span>${esc(word.pinyin)}</span><small>${esc(word.vn || '')}</small>`;
  $('.pr-chart').innerHTML = ''; $('.pr-extra').innerHTML = '';
  $('[data-a=mine]').disabled = true;
  $('[data-a=mic]').disabled = true;
  $('.pr-note').textContent = SR
    ? 'Phần thanh điệu được chấm ngay trên máy bạn và web không lưu bản thu. Phần nhận dạng chữ do trình duyệt thực hiện, có thể gửi giọng nói tới Google hoặc Apple.'
    : 'Thanh điệu được chấm ngay trên máy bạn, web không lưu bản thu. Trình duyệt này không hỗ trợ nhận dạng chữ; muốn dùng thêm, hãy mở bằng Chrome hoặc Safari.';
  say('Đang tải…');
  try { s.t = await loadTables(); } catch (e) { if (state === s) say('Không tải được dữ liệu chấm phát âm. Kiểm tra mạng rồi mở lại.', 'bad'); return; }
  if (state !== s) return;
  const bare = word.hanzi.replace(/（[^）]*）|\([^)]*\)/g, '');
  s.hanzi = hanziOf(bare).join('');
  s.syl = splitPinyin(word.pinyin, s.t.valid, s.hanzi.length);
  if (!s.syl || !s.syl.length) { say('Từ này chưa hỗ trợ chấm phát âm.', 'bad'); return; }
  s.want = spokenTones(s.syl, s.hanzi);
  drawChart();
  if (!navigator.mediaDevices || !window.MediaRecorder) { say('Trình duyệt này không cho thu âm. Hãy mở trang bằng Chrome hoặc Safari.', 'bad'); return; }
  $('[data-a=mic]').disabled = false;
  say('Nghe mẫu, rồi bấm micro và đọc to một lần.');
  $('[data-a=mic]').focus({ preventScroll: true });
}

function close() {
  const s = state;
  state = null;
  if (s) { stopAll(s); if (s.url) URL.revokeObjectURL(s.url); if (s.back && s.back.isConnected) s.back.focus({ preventScroll: true }); }
  if (player) player.pause();
  root.classList.remove('show');
}

function say(text, kind = '') {
  const el = $('.pr-status');
  el.className = `pr-status ${kind}`;
  el.textContent = text;
}
function setMode(mode) {
  state.mode = mode;
  const mic = $('[data-a=mic]');
  mic.classList.toggle('live', mode === 'rec' || mode === 'words');
  mic.setAttribute('aria-label', mode === 'rec' ? 'Dừng thu' : 'Bấm để đọc');
  mic.disabled = mode === 'work' || mode === 'words' || mode === 'ask';
  root.querySelectorAll('[data-a=model],[data-a=words]').forEach((b) => { b.disabled = mode !== 'idle'; });
  $('[data-a=mine]').disabled = mode !== 'idle' || !state.url;
}

let player;
function playModel() { if (player) player.pause(); state.speak(hanziOf(state.word.hanzi).join('')); }
function playMine() {
  if (!state.url) return;
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  player = player || new Audio();
  player.src = state.url;
  player.play().catch(() => say('Không phát lại được bản thu trên trình duyệt này.', 'bad'));
}

/* ---------- Thu âm ---------- */
let ctx;
async function toggleMic() {
  const s = state;
  if (s.mode === 'rec') { s.stop(); return; }
  if (s.mode !== 'idle') return;
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  if (player) player.pause();
  setMode('ask');
  say('Hãy cho phép dùng micro nếu trình duyệt hỏi.');
  let stream;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume();
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } });
  } catch (e) {
    if (state !== s) return;
    setMode('idle');
    say(e.name === 'NotAllowedError' ? 'Bạn chưa cho phép dùng micro. Bấm biểu tượng ổ khoá cạnh địa chỉ trang để bật lại.'
      : e.name === 'NotFoundError' ? 'Không tìm thấy micro nào trên máy.' : 'Không mở được micro. Có thể ứng dụng khác đang dùng.', 'bad');
    return;
  }
  if (state !== s) { stream.getTracks().forEach((t) => t.stop()); return; }
  s.stream = stream;
  s.heard = null; s.results = null; $('.pr-extra').innerHTML = '';
  drawChart();
  const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find((t) => MediaRecorder.isTypeSupported(t));
  const rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined), chunks = [];
  rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  rec.onstop = () => {
    clearInterval(s.watch);
    stream.getTracks().forEach((t) => t.stop());
    s.stream = null;
    if (state === s) grade(s, new Blob(chunks, { type: rec.mimeType }));
  };
  s.stop = () => { if (rec.state !== 'inactive') rec.stop(); if (s.sr) { try { s.sr.stop(); } catch (e) { /* đã dừng */ } } };
  if (SR && !MOBILE) recognise(s);
  watchLevel(s, stream);
  rec.start();
  setMode('rec');
  say('Đang nghe… đọc to một lần.', 'live');
}

// Tự dừng khi đã nói xong (im lặng 0,9 giây) hoặc quá lâu.
function watchLevel(s, stream) {
  const src = ctx.createMediaStreamSource(stream), an = ctx.createAnalyser(), buf = new Float32Array(1024), t0 = performance.now();
  an.fftSize = 1024; src.connect(an);
  let floor = 0.01, spokeAt = 0, last = 0;
  const limit = 4000 + s.syl.length * 500, mic = $('[data-a=mic]');
  s.watch = setInterval(() => {
    an.getFloatTimeDomainData(buf);
    const rms = Math.sqrt(buf.reduce((n, v) => n + v * v, 0) / buf.length), now = performance.now() - t0;
    mic.style.setProperty('--lv', Math.min(1, rms * 9).toFixed(2));
    if (now < 250) { floor = Math.min(0.03, Math.max(0.004, rms)); return; }
    if (rms > Math.max(0.012, floor * 2.5)) { spokeAt = spokeAt || now; last = now; }
    if ((spokeAt && now - last > 900) || now > limit) s.stop();
  }, 50);
}

function stopAll(s) {
  clearInterval(s.watch);
  if (s.stop) s.stop();
  if (s.stream) s.stream.getTracks().forEach((t) => t.stop());
  if (s.sr) { try { s.sr.abort(); } catch (e) { /* đã dừng */ } }
}

async function grade(s, blob) {
  setMode('work');
  say('Đang phân tích…');
  if (s.url) URL.revokeObjectURL(s.url);
  s.url = URL.createObjectURL(blob);
  let audio;
  try {
    const raw = await blob.arrayBuffer();
    audio = await new Promise((ok, no) => { const p = ctx.decodeAudioData(raw, ok, no); if (p) p.catch(no); });
  } catch (e) { audio = null; }
  if (state !== s) return;
  if (!audio) { setMode('idle'); say('Không đọc được bản thu. Bạn thử lại nhé.', 'bad'); return; }
  const samples = resample(audio.getChannelData(0), audio.sampleRate);
  // Đủ 3 lượt mới tin vào cao độ giọng quen thuộc của người dùng.
  const known = myPitch.length >= 3 ? [...myPitch].sort((a, b) => a - b)[myPitch.length >> 1] : 0;
  const a = analyse(samples, s.syl.length);
  setMode('idle');
  if (a.error) { say(a.error === 'quiet' ? 'Chưa nghe thấy giọng bạn. Đưa micro lại gần và đọc to hơn nhé.' : 'Chưa nghe rõ. Bạn đọc lại một lần nữa nhé.', 'bad'); return; }
  myPitch.push(a.median); if (myPitch.length > 15) myPitch.shift();
  s.results = judge(s, a, known);
  drawChart(a);
  report(s);
}

function judge(s, a, known) {
  return a.syllables.map((y, i) => {
    const want = s.want[i];
    if (!want) return { want, ok: true, skip: true };
    if (!y.x) return { want, unclear: true };
    const p = classify(s.t.model, y.x);
    // Một âm đơn thì hình dạng thôi chưa đủ phân biệt cao/thấp: dùng thêm giọng quen thuộc.
    if (known && a.syllables.length === 1) {
      const lift = 12 * Math.log2(a.median / known);
      p[0] *= Math.exp(0.25 * Math.max(-4, Math.min(4, lift))); p[2] *= Math.exp(-0.25 * Math.max(-4, Math.min(4, lift)));
      const sum = p.reduce((x, v) => x + v, 0); p.forEach((v, k) => { p[k] = v / sum; });
    }
    const got = p.indexOf(Math.max(...p)) + 1;
    const ok = got === want || p[want - 1] >= 0.25;
    return { want, got, ok, unclear: !ok && p[got - 1] < 0.7 };
  });
}

function report(s) {
  const r = s.results, bad = r.map((x, i) => ({ ...x, i })).filter((x) => !x.ok && !x.unclear), dim = r.filter((x) => x.unclear);
  if (!bad.length && !dim.length) say(r.every((x) => x.skip) ? 'Âm nhẹ, đọc ngắn và nhỏ là được.' : 'Thanh điệu chuẩn rồi!', 'good');
  else if (bad.length) {
    const b = bad[0];
    say(`Âm “${s.syl[b.i].text}” nghe giống ${TONE_NAMES[b.got]}, cần đọc ${TONE_NAMES[b.want]}: ${TONE_TIPS[b.want]}.${bad.length > 1 ? ' Xem thêm các âm màu đỏ.' : ''}`, 'bad');
  } else say('Có âm chưa nghe rõ thanh điệu (màu xám). Đọc chậm và to hơn một chút nhé.', 'dim');
  extra(s);
}

/* ---------- Biểu đồ thanh điệu ---------- */
function drawChart(a) {
  const s = state, n = s.syl.length, W = 340, H = 150, top = 14, h = 96, cw = W / n;
  const path = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
  let lo = -5, hi = 5;
  if (a) {
    const all = a.syllables.flatMap((y) => (y.contour ? y.contour.y : []));
    if (all.length) { const mid = (Math.max(...all) + Math.min(...all)) / 2, span = Math.max(9, Math.max(...all) - Math.min(...all)); lo = mid - span / 2; hi = mid + span / 2; }
  }
  const cells = s.syl.map((y, i) => {
    const x0 = i * cw, pad = cw * 0.16, r = s.results && a ? s.results[i] : null;
    const curve = s.want[i] === 3 && i < n - 1 ? HALF_THIRD : TONE_CURVES[s.want[i]];
    const at = (u, v) => [x0 + pad + u * (cw - pad * 2), top + (1 - v) * h];
    let guide = '';
    if (curve) { const [p, q, e] = [at(0, curve[0]), at(0.5, 2 * curve[1] - (curve[0] + curve[2]) / 2), at(1, curve[2])]; guide = `<path class="pr-guide" d="M${p}Q${q} ${e}"/>`; } else guide = `<circle class="pr-dot" cx="${x0 + cw / 2}" cy="${top + h * 0.6}" r="7"/>`;
    const c = a && a.syllables[i].contour, cls = !r ? '' : r.skip ? 'dim' : r.unclear ? 'dim' : r.ok ? 'good' : 'bad';
    const mine = c ? `<path class="pr-mine ${cls}" pathLength="1" style="animation-delay:${i * 0.25}s" d="${path(c.y.map((v, k) => at(k / (c.y.length - 1), Math.max(0, Math.min(1, (v - lo) / (hi - lo))))))}"/>` : '';
    return `${i ? `<line class="pr-sep" x1="${x0}" x2="${x0}" y1="${top}" y2="${top + h}"/>` : ''}${guide}${mine}<text class="pr-syl ${cls}" x="${x0 + cw / 2}" y="${H - 14}">${esc(y.text)}</text>`;
  }).join('');
  const sandhi = s.want.some((t, i) => t !== s.syl[i].tone);
  $('.pr-chart').innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Đường thanh điệu mẫu${a ? ' và giọng của bạn' : ''}">${cells}</svg>
    <div class="pr-key"><span class="k1">Mẫu</span>${a ? '<span class="k2">Giọng bạn</span>' : ''}</div>
    ${sandhi ? `<div class="pr-sandhi">Khi đọc liền, thanh điệu đổi thành ${s.want.map((t) => (t ? t : 'nhẹ')).join(' + ')}.</div>` : ''}`;
}

/* ---------- Nhận dạng chữ (Web Speech API) ---------- */
function recognise(s) {
  if (s.sr) { try { s.sr.abort(); } catch (e) { /* đã dừng */ } }
  const sr = new SR();
  s.sr = sr; s.heard = { wait: true };
  sr.lang = 'zh-CN'; sr.maxAlternatives = 5; sr.interimResults = false;
  let got = false;
  const end = (h) => { if (got || state !== s || s.sr !== sr) return; got = true; s.heard = h; s.sr = null; if (s.mode === 'words') { setMode('idle'); say(s.results ? 'Xem kết quả bên dưới. Bấm micro để đọc lại.' : 'Bấm micro để chấm thanh điệu.'); } extra(s); };
  sr.onresult = (e) => {
    const list = [...e.results[0]].map((x) => x.transcript.trim()).filter((t) => hanziOf(t).length);
    end(list.length ? { list } : { error: 'no-speech' });
  };
  sr.onerror = (e) => end({ error: e.error });
  sr.onend = () => end({ error: 'no-speech' });
  // Vài trình duyệt nhúng có API nhưng không bao giờ trả lời.
  setTimeout(() => { if (!got) { end({ error: 'timeout' }); try { sr.abort(); } catch (e) { /* đã dừng */ } } }, 12000);
  try { sr.start(); } catch (e) { end({ error: 'start' }); }
  return sr;
}
function startWords() {
  if (state.mode !== 'idle') return;
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  setMode('words');
  say('Đang nghe… đọc lại từ này một lần.', 'live');
  recognise(state);
}

// So âm tiết (không xét thanh) giữa chữ máy nghe được và từ cần đọc.
function compare(s, text) {
  const h = hanziOf(text), want = [];
  let k = 0;
  s.syl.forEach((y) => { want.push(y.py); k++; if (y.er) { want.push('er'); k++; } });
  const read = (c) => s.t.read.get(c) || new Set();
  const dp = Array.from({ length: want.length + 1 }, (_, i) => Array.from({ length: h.length + 1 }, (_, j) => (i ? (j ? 0 : i) : j)));
  const same = (i, j) => s.hanzi[i] === h[j] || read(h[j]).has(want[i]);
  for (let i = 1; i <= want.length; i++) for (let j = 1; j <= h.length; j++) dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (same(i - 1, j - 1) ? 0 : 1));
  return { text, dist: dp[want.length][h.length], exact: h.join('') === s.hanzi, py: h.map((c) => [...read(c)][0] || '?').join(' ') };
}
function extra(s) {
  const el = $('.pr-extra'), again = SR && MOBILE ? `<button type="button" class="pr-words" data-a="words">${s.heard ? 'Kiểm tra chữ lần nữa' : 'Kiểm tra máy có nghe ra đúng từ không'}</button>` : '';
  const h = s.heard;
  let html = '';
  if (h && h.wait) html = '<p>Đang nhận dạng chữ…</p>';
  else if (h && h.error) html = `<p>${h.error === 'not-allowed' || h.error === 'service-not-allowed' ? 'Trình duyệt không cho dùng nhận dạng chữ.' : h.error === 'network' ? 'Không nhận dạng được chữ vì lỗi mạng.' : s.syl.length === 1 ? 'Máy không nhận ra chữ. Từ một âm tiết thường khó nhận dạng, không hẳn là bạn đọc sai.' : 'Máy không nhận ra chữ nào.'}</p>`;
  else if (h) {
    const c = h.list.map((t) => compare(s, t)), best = c.reduce((a, b) => (b.dist < a.dist ? b : a)), first = c[0];
    html = best.dist === 0
      ? `<p class="good">Máy nghe ra: <b class="hanzi">${esc(best.exact ? s.hanzi : best.text)}</b>${best.exact ? '' : ', cùng âm với từ cần đọc'}. Phụ âm và vần ổn.</p>`
      : `<p class="bad">Máy nghe ra: <b class="hanzi">${esc(first.text)}</b> (${esc(first.py)}), cần đọc <b>${esc(s.syl.map((y) => y.py + (y.er ? 'r' : '')).join(' '))}</b>. Để ý phụ âm đầu và vần.</p>`;
  }
  if (h && h.list && s.results && s.results.every((x) => x.ok) && html.includes('class="bad"')) say('Thanh điệu ổn, nhưng máy nghe ra từ khác. Xem bên dưới.', 'dim');
  el.innerHTML = html + again;
}
