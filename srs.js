/* Ôn tập ngắt quãng, sổ từ hay sai và bài học hôm nay. Nạp sau app.js, dùng chung các hàm của file đó.

   Mỗi từ có một dòng "bậc,ngày,lúc,sai,bậc viết,ngày viết" trong localStorage (đồng bộ từng từ qua firebase-sync.js):
   - bậc:  0..6, khoảng cách ôn lấy theo SRS_GAPS
   - ngày: số thứ tự ngày cần ôn lại (0: chưa vào lịch, -1: từ không còn trong giáo trình)
   - lúc:  giây của lần sửa cuối, hai máy sửa cùng một từ thì lấy bản mới hơn
   - sai:  còn cần trả lời đúng bao nhiêu lần nữa mới ra khỏi sổ từ hay sai
   - bậc viết, ngày viết: như bậc và ngày nhưng cho tập viết (write.js); chưa viết lần nào thì không có */
const SRS_KEY = KNOWN_KEY.replace('known', 'srs');
const TODAY_KEY = KNOWN_KEY.replace('known', 'today');
const SRS_GAPS = [1, 1, 3, 7, 16, 35, 90];
const SRS_SEED_PER_DAY = 15; // từ thuộc từ trước khi có lịch: rải mỗi ngày chừng này
const TODAY_REVIEW_MAX = 20, REVIEW_MAX = 30, TODAY_NEW = 5, TODAY_LINES = 4, TODAY_CHARS = 45;
const TODAY_ICON_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" class="icon-nav" aria-hidden="true"><path d="M4 9h16v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z" opacity=".4"/><path d="M7 2.5h2V5h6V2.5h2V5h1a2 2 0 0 1 2 2v2H4V7a2 2 0 0 1 2-2h1ZM11 18.2l-3.4-3.3 1.4-1.4 2 1.9 4-3.9 1.4 1.4Z"/></svg>';
const REVIEW_ICON_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" class="icon-nav" aria-hidden="true"><circle cx="12" cy="12" r="6" opacity=".4"/><path d="M12 3a9 9 0 0 1 7.8 4.5V4.6h2V11h-6.4V9h2.8A7 7 0 0 0 5.1 11H3.06A9 9 0 0 1 12 3Zm0 18a9 9 0 0 1-7.8-4.5v2.9h-2V13h6.4v2H5.8a7 7 0 0 0 13.1-2h2.04A9 9 0 0 1 12 21Z"/></svg>';
const MISTAKE_ICON_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" class="icon-nav" aria-hidden="true"><path d="M5 3h12a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2Z" opacity=".4"/><path d="m9.2 7.2 2.8 2.8 2.8-2.8 1.4 1.4-2.8 2.8 2.8 2.8-1.4 1.4-2.8-2.8-2.8 2.8-1.4-1.4 2.8-2.8-2.8-2.8Z"/></svg>';

/* ===== Dữ liệu ===== */
const dayNo = () => { const n = new Date(); return Math.floor((n.getTime() - n.getTimezoneOffset() * 60000) / 864e5); };
const readJson = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } };
const writeJson = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } };
let srsMap = readJson(SRS_KEY) || {};
const srsGet = (key) => { const [s, d, t, w, v = 0, e = 0] = (srsMap[key] || '0,0,0,0').split(',').map(Number); return { s, d, t, w, v, e }; };
const srsPut = (key, r) => { srsMap[key] = [r.s, r.d, r.t, r.w, ...(r.e ? [r.v, r.e] : [])].join(','); };
function srsEdit(changes) { // [[khoá, bản ghi]]; đọc lại trước khi ghi vì tab khác có thể vừa đổi
  srsMap = readJson(SRS_KEY) || {};
  const now = Math.floor(Date.now() / 1000);
  changes.forEach(([key, r]) => srsPut(key, { ...r, t: Math.max(now, srsGet(key).t + 1) }));
  writeJson(SRS_KEY, srsMap);
  paintSrsBadges();
}

/* strong: tự nhớ lại bằng thẻ, được đẩy lịch ôn ra xa. Trắc nghiệm và game dễ đoán trúng nên chỉ gỡ dần khỏi sổ từ sai. */
function srsGrade(key, ok, { strong = false, miss = true } = {}) {
  srsMap = readJson(SRS_KEY) || {};
  const r = srsGet(key), today = dayNo(), before = `${r.s},${r.d},${r.w}`;
  if (ok) {
    r.w = Math.max(0, r.w - 1);
    if (strong && r.d <= today) { r.s = Math.min(r.s + 1, SRS_GAPS.length - 1); r.d = today + SRS_GAPS[r.s]; }
  } else {
    if (miss) r.w = Math.min(9, r.w + 1);
    if (strong) { r.s = 0; r.d = today + 1; } else if (r.d > 0) { r.s = Math.max(0, r.s - 1); r.d = Math.min(r.d, today + 1); }
  }
  if (`${r.s},${r.d},${r.w}` !== before) srsEdit([[key, r]]);
}
/* Tự viết từ trí nhớ: có lịch riêng, không đụng tới lịch nhớ nghĩa. Viết đúng khi chưa tới hạn thì giữ nguyên lịch. */
function srsWrite(key, ok) {
  srsMap = readJson(SRS_KEY) || {};
  const r = srsGet(key), today = dayNo();
  if (ok && r.e > today) return;
  const v = ok ? Math.min(r.v + 1, SRS_GAPS.length - 1) : 0;
  srsEdit([[key, { ...r, v, e: today + SRS_GAPS[v] }]]);
}
/* Bấm ngôi sao: thuộc thì mai hỏi lại, bỏ thuộc thì rút khỏi lịch. */
function srsStar(key, known) {
  srsMap = readJson(SRS_KEY) || {};
  const r = srsGet(key);
  if (known && r.d > 0) return;
  srsEdit([[key, { ...r, s: known ? 1 : 0, d: known ? dayNo() + SRS_GAPS[1] : 0 }]]);
}
/* Từ đã thuộc mà chưa có lịch: xếp dần từ hôm nay, bài đầu trước. Dấu thời gian nhỏ nhất để không đè bản ghi thật ở máy khác. */
function srsSeed() {
  srsMap = readJson(SRS_KEY) || {};
  const todo = Object.keys(knownMap).filter((k) => srsGet(k).d === 0).sort((a, b) => parseInt(a, 10) - parseInt(b, 10) || parseInt(a.split('__')[1], 10) - parseInt(b.split('__')[1], 10));
  if (todo.length) {
    const load = {};
    Object.keys(srsMap).forEach((k) => { const { d } = srsGet(k); load[d] = (load[d] || 0) + 1; });
    let day = dayNo();
    todo.forEach((k) => {
      while ((load[day] || 0) >= SRS_SEED_PER_DAY) day++;
      load[day] = (load[day] || 0) + 1;
      const r = srsGet(k);
      srsPut(k, { ...r, s: 2, d: day, t: r.t + 1 });
    });
    writeJson(SRS_KEY, srsMap);
  }
  paintSrsBadges();
}
const srsKeys = (test) => Object.keys(srsMap).filter((k) => test(srsGet(k)));
const dueKeys = (day = dayNo()) => srsKeys((r) => r.d > 0 && r.d <= day);
const mistakeKeys = () => srsKeys((r) => r.w > 0 && r.d >= 0);

/* Khoá -> từ, tải đúng những bài cần. Từ đã bị sửa hoặc xoá khỏi giáo trình thì loại khỏi lịch. */
async function wordsOf(keys) {
  await Promise.all([...new Set(keys.map((k) => parseInt(k, 10)))].map(ensureLessonLoaded));
  const byKey = new Map(ALL_VOCAB.map((v) => [v.key, v])), lost = keys.filter((k) => !byKey.has(k));
  if (lost.length) srsEdit(lost.map((k) => [k, { ...srsGet(k), d: -1, w: 0 }]));
  return keys.map((k) => byKey.get(k)).filter(Boolean);
}
async function dueWords(max) {
  const keys = dueKeys().map((k) => [k, srsGet(k)]).sort(([, a], [, b]) => b.w - a.w || a.d - b.d).map(([k]) => k);
  const list = (await wordsOf(keys)).slice(0, max);
  shuffle(list);
  return list;
}

/* Chép chính tả: chữ gõ thiếu thuộc từ nào thì ghi từ đó. Gõ bừa (đúng chưa tới 1/3 câu) thì bỏ qua. */
function srsDictation(ops) {
  const chars = ops.filter((o) => o.type !== 'extra' && /[\u4e00-\u9fff]/.test(o.ch)), hit = chars.filter((o) => o.type === 'match').length;
  if (!chars.length || hit < chars.length / 3) return;
  const text = chars.map((o) => o.ch).join(''), words = ALL_VOCAB.slice().sort((a, b) => b.hanzi.length - a.hanzi.length), done = new Set();
  for (let i = 0; i < text.length;) {
    const v = words.find((x) => text.startsWith(x.hanzi, i));
    if (v && !done.has(v.key)) { done.add(v.key); srsGrade(v.key, chars.slice(i, i + v.hanzi.length).every((o) => o.type === 'match')); }
    i += v ? v.hanzi.length : 1;
  }
}
window.addEventListener('hsk:word', (e) => { if (e.detail.key) srsGrade(e.detail.key, e.detail.ok); });

/* ===== Bài học hôm nay: { d: ngày, l: bài người học chọn là đang học, lt: lúc chọn (hai mục này giữ qua các ngày), n: [từ mới], m: [điểm ngữ pháp], x: 'bài/bài khoá', done: { r, m, n, d, g } } — 1 đã làm, 2 bỏ qua ===== */
const readToday = () => { const p = readJson(TODAY_KEY); if (p && p.d === dayNo()) return p; return { d: dayNo(), done: {}, ...(p && p.l ? { l: p.l, lt: p.lt } : {}) }; };
function finishToday(step, how = 1) {
  const p = readToday(); p.done = { ...p.done, [step]: how }; writeJson(TODAY_KEY, p);
  // Kế hoạch thi của admin (ke-hoach.js): chỉ tính khi làm thật cả bài, không bỏ qua phần nào.
  if (window.__hskPlan && /^hsk4/.test(KNOWN_KEY) && Object.values(todayStatus(p)).every((x) => x === 1)) { const t = new Date(); window.__hskPlan.log(`a.${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`, Date.now()); }
}
/* Người học tự chọn bài đang học: phần nào hôm nay chưa làm thì lấy lại nội dung theo bài đó. */
function pickLesson(id) {
  const p = readToday();
  p.l = id; p.lt = Date.now();
  [['n', 'n'], ['m', 'm'], ['d', 'x']].forEach(([step, field]) => { if (!p.done[step]) delete p[field]; });
  writeJson(TODAY_KEY, p);
}
function todayStatus(p = readToday()) {
  const allNew = p.n ? p.n.every(isKnown) : knownCount() >= totalVocabCount();
  return { r: p.done.r || (dueKeys().length ? 0 : 1), m: p.done.m || 0, n: p.done.n || (allNew ? 1 : 0), d: p.done.d || 0, g: p.done.g || 0 };
}
async function todayPlan() {
  const p = readToday();
  const known = knownByLesson(), next = LESSONS.indexOf(nextLesson(known));
  // Phần chưa làm mà lấy từ bài chưa học tới thì chọn lại.
  const ahead = (key) => LESSONS.findIndex((l) => l.id === parseInt(key, 10)) > next;
  if (p.x && !p.done.d && ahead(p.x)) p.x = '';
  if (p.m && !p.done.m && p.m.some(ahead)) p.m = null;
  if (p.n && !p.done.n && p.n.length && ahead(p.n[0])) p.n = null;
  if (!p.n) {
    p.n = [];
    for (const l of [...LESSONS.slice(next), ...LESSONS.slice(0, next)]) {
      if (p.n.length >= TODAY_NEW) break;
      if ((known[l.id] || 0) >= l.vocabCount) continue;
      await ensureLessonLoaded(l.id);
      ALL_VOCAB.filter((v) => v.lessonId === l.id && !isKnown(v.key) && srsGet(v.key).d === 0).slice(0, TODAY_NEW - p.n.length).forEach((v) => p.n.push(v.key));
    }
  }
  if (!p.x) { // mỗi ngày một bài khoá của bài đang học; mới học chưa được nửa số từ thì lấy bài trước đó
    const fresh = !halfKnown(known, LESSONS[next]), l = LESSONS[fresh && next ? next - 1 : next];
    await ensureLessonLoaded(l.id);
    const texts = l.texts.map((t, i) => i).filter((i) => l.texts[i].audio_dialogue);
    p.x = texts.length ? `${l.id}/${texts[fresh && !next ? 0 : p.d % texts.length]}` : '';
  }
  if (!p.m) p.m = gramPicks();
  p.done = { ...readToday().done };
  writeJson(TODAY_KEY, p);
  return p;
}
const TODAY_STEPS = [
  ['r', 'Ôn từ đến hạn', () => { const n = dueKeys().length; return n ? `${Math.min(n, TODAY_REVIEW_MAX)} từ, rồi viết` : 'Không có từ nào'; }],
  ['m', 'Ôn ngữ pháp', (p) => `${(p.m || gramPicks()).length} điểm`],
  ['n', 'Học từ mới', (p) => { const n = p.n ? p.n.length : Math.min(TODAY_NEW, Math.max(0, totalVocabCount() - knownCount())); return n ? `${n} từ` : 'Đã học hết'; }],
  ['d', 'Nghe chép', () => '1 đoạn ngắn'],
  ['g', 'Chơi một ván', () => 'Với từ vừa ôn'],
];
function todayStepsHtml(p, status, current) {
  return `<ol class="td-steps">${TODAY_STEPS.map(([id, name, note], i) => {
    const s = status[id];
    return `<li class="${s ? 'done' : ''}${s === 2 ? ' skipped' : ''}${id === current ? ' now' : ''}"${id === current ? ' aria-current="step"' : ''}><i>${s === 1 ? CHECK_ICON_SVG : s === 2 ? '–' : i + 1}</i><span><b>${name}</b><small>${s === 2 ? 'Đã bỏ qua' : s === 1 && p.done[id] ? 'Đã xong' : note(p)}</small></span></li>`;
  }).join('')}</ol>`;
}
/* Khối đầu trang chủ của cấp độ */
function homeTodayHtml() {
  const p = readToday(), st = todayStatus(p), due = dueKeys().length, wrong = mistakeKeys().length;
  const left = Object.values(st).filter((s) => !s).length, begun = Object.keys(p.done).length > 0;
  return `
    <section class="td-home" aria-label="Hôm nay">
      <div class="td-home-head">
        <h2>${due ? `Hôm nay có <b>${due}</b> từ cần ôn` : !srsKeys((r) => r.d > 0).length ? `Bắt đầu với ${TODAY_NEW} từ mỗi ngày` : 'Hôm nay không còn từ nào cần ôn'}</h2>
        <p>${left ? `Bài hôm nay khoảng 10 phút, làm lần lượt ${TODAY_STEPS.length} phần.` : 'Bạn đã làm xong bài hôm nay.'}</p>
      </div>
      ${todayStepsHtml(p, st)}
      <div class="td-home-go">
        <a class="td-cta" href="#/today">${!left ? 'Xem lại hôm nay' : begun ? 'Học tiếp bài hôm nay' : 'Bắt đầu bài hôm nay'}</a>
        <a class="td-link" href="#/review">Lịch ôn tập</a>
        <a class="td-link" href="#/mistakes">Từ hay sai${wrong ? ` (${wrong})` : ''}</a>
      </div>
    </section>`;
}

async function renderToday(main, toReview) {
  const gen = routeGen;
  main.innerHTML = '<div class="main-inner"><div class="empty-state">Đang chuẩn bị bài hôm nay…</div></div>';
  let p;
  try { p = await todayPlan(); } catch (e) { if (gen === routeGen) main.querySelector('.empty-state').textContent = 'Không tải được bài hôm nay. Kiểm tra mạng rồi mở lại trang này.'; return; }
  if (gen !== routeGen) return;
  const st = todayStatus(p), now = (TODAY_STEPS.find(([id]) => !st[id]) || [])[0];
  main.innerHTML = `
    <div class="main-inner td">
      <div class="td-top">
        <div class="section-title">${TODAY_ICON_SVG} Bài học hôm nay</div>
        <label class="td-at">Đang học <select id="tdAt">${LESSONS.map((l) => `<option value="${l.id}"${l === nextLesson(knownByLesson()) ? ' selected' : ''}>Bài ${l.id}</option>`).join('')}</select></label>
      </div>
      ${todayStepsHtml(p, st, now)}
      <section class="td-panel" id="tdPanel"></section>
      ${now ? '<button type="button" class="td-skip" id="tdSkip">Bỏ qua phần này</button>' : ''}
      <section class="td-review" id="tdReview" aria-label="Ôn tập"></section>
    </div>`;
  const panel = document.getElementById('tdPanel'), again = () => { if (gen === routeGen) route(); };
  document.getElementById('tdAt').addEventListener('change', (e) => { pickLesson(Number(e.target.value)); paintLessonProgress(); again(); });
  if (now) document.getElementById('tdSkip').addEventListener('click', () => { finishToday(now, 2); again(); });
  ({ r: todayReview, m: todayGrammar, n: todayNew, d: todayDictation, g: todayGame }[now] || todayDone)(panel, p, (how) => { finishToday(now, how); again(); }, again);
  paintReview(now);
  if (toReview) document.getElementById('tdReview').scrollIntoView();
}

function todayReview(panel, p, done, again) {
  const n = dueKeys().length;
  panel.innerHTML = `<h2>${n > TODAY_REVIEW_MAX ? `Ôn ${TODAY_REVIEW_MAX} trong ${n} từ đến hạn` : `Ôn ${n} từ đến hạn`}</h2>
    <p>Nhìn chữ, tự nhớ nghĩa rồi lật thẻ. Nhớ thì vuốt phải, quên thì vuốt trái. Cuối phần này viết lại vài từ từ trí nhớ.</p>
    <button type="button" class="td-cta">Bắt đầu ôn</button>`;
  panel.querySelector('.td-cta').addEventListener('click', async (e) => {
    e.target.disabled = true;
    const words = await dueWords(TODAY_REVIEW_MAX);
    if (words.length) startReviewRun(words, (finished) => (finished ? done() : again())); else again();
  });
}

function todayNew(panel, p, done, again) {
  wordsOf(p.n.filter((k) => !isKnown(k))).then((words) => {
    if (!words.length) { done(); return; }
    let i = 0;
    const show = () => {
      const v = words[i], last = i === words.length - 1;
      panel.innerHTML = `
        <div class="td-count">Từ mới ${i + 1}/${words.length}</div>
        <div class="td-word">
          <div class="td-hanzi hanzi">${v.hanzi}</div>
          <div class="td-pinyin">${v.pinyin}</div>
          <div class="td-vn">${v.vn}</div>
          <div class="td-tools">
            <button type="button" class="btn btn-ghost" data-speak="${encodeURIComponent(v.hanzi)}">${SPEAKER_ICON_SVG} Nghe</button>
            ${canPronounce(v) ? `<button type="button" class="btn btn-ghost" id="tdSay">${MIC_ICON_SVG} Luyện đọc</button>` : ''}
            <button type="button" class="btn btn-ghost" id="tdWrite">${PENCIL_ICON_SVG} Nét chữ</button>
          </div>
          <div class="glyphs" id="tdGlyph"></div>
          ${(v.examples || []).slice(0, 2).map(exampleRowHtml).join('')}
        </div>
        <div class="td-row">
          ${i ? '<button type="button" class="btn btn-ghost" id="tdPrev">Từ trước</button>' : '<span></span>'}
          <button type="button" class="td-cta" id="tdNext">${last ? 'Thử nhớ lại' : 'Từ tiếp theo'}</button>
        </div>`;
      attachVocabRowEvents(panel);
      fillGlyphs(document.getElementById('tdGlyph'), hanziOf(v));
      const say = document.getElementById('tdSay'), prev = document.getElementById('tdPrev');
      if (say) say.addEventListener('click', () => openPronounceModal(v));
      if (prev) prev.addEventListener('click', () => { i--; show(); });
      document.getElementById('tdWrite').addEventListener('click', () => openStrokeModal(v));
      document.getElementById('tdNext').addEventListener('click', () => {
        if (!last) { i++; show(); speak(words[i].hanzi); return; }
        const deck = words.slice(); shuffle(deck);
        startCardRun(deck, {
          title: 'Từ mới',
          grade: (w, ok) => { if (ok) { setKnown(w.key, true); srsGrade(w.key, true, { strong: true }); } },
          done: (finished) => (finished ? done() : again()),
        });
      });
    };
    show();
  }).catch(() => { panel.innerHTML = '<p>Không tải được từ mới. Kiểm tra mạng rồi mở lại trang này.</p>'; });
}

async function todayDictation(panel, p, done) {
  const [id, ti] = p.x.split('/').map(Number);
  panel.innerHTML = '<div class="empty-state">Đang tải đoạn nghe…</div>';
  let lesson, t, html = '';
  try {
    lesson = await ensureLessonLoaded(id); t = lesson.texts[ti];
    html = buildDictationBodyHtml(t, await fetchDictationTimestamps(t.audio_dialogue));
  } catch (e) { /* báo bên dưới */ }
  if (!panel.isConnected) return;
  const box = document.createElement('div');
  box.innerHTML = html;
  const lines = [...box.querySelectorAll('.dictation-line')];
  // Tối đa 4 câu; câu dài (HSK3, HSK4) thì dừng khi đã đủ chữ.
  let chars = 0, need = 0;
  while (need < Math.min(lines.length, TODAY_LINES) && (!need || chars < TODAY_CHARS)) chars += normalizeForMatch(decodeURIComponent(lines[need++].dataset.answer)).length;
  lines.slice(need).forEach((l) => l.remove());
  if (!lines.length) { panel.innerHTML = '<p>Chưa tải được đoạn nghe. Bạn có thể thử lại sau hoặc bỏ qua phần này.</p>'; return; }
  const checked = new Set();
  panel.innerHTML = `<h2>Nghe rồi chép lại ${need} câu</h2><p>Bài ${lesson.id}, ${t.label}. Bấm loa để nghe, nghe lại bao nhiêu lần cũng được.</p>`;
  const audio = new Audio(audioSrc(t.audio_dialogue));
  audio.preload = 'none'; audio.hidden = true;
  const next = document.createElement('button');
  next.type = 'button'; next.className = 'td-cta'; next.disabled = true; next.textContent = `Đã kiểm tra 0/${need} câu`;
  panel.append(box, audio, next);
  wireDictationEvents(box, audio, (line) => {
    checked.add(line);
    next.disabled = checked.size < need;
    next.textContent = next.disabled ? `Đã kiểm tra ${checked.size}/${need} câu` : 'Xong, sang phần chơi';
  });
  next.addEventListener('click', () => { audio.pause(); done(); });
}

function todayGame(panel, p, done, again) {
  const ids = Object.keys(GAMES), g = GAMES[ids[p.d % ids.length]];
  panel.innerHTML = `<img class="td-cover" src="${gameCover(g)}" alt="" width="960" height="540">
    <h2>${g.title}</h2><p>${g.how[1]} Ván này lấy từ mới, từ hay sai và từ bạn vừa ôn.</p>
    <p class="gs-error" role="alert" hidden></p>
    <button type="button" class="td-cta">Chơi một ván</button>`;
  const btn = panel.querySelector('.td-cta');
  btn.addEventListener('click', async () => {
    btn.disabled = true; btn.textContent = 'Đang tải…';
    try {
      const today = dayNo(), wrong = mistakeKeys();
      const recent = srsKeys((r) => r.d > today).sort((a, b) => srsGet(b).t - srsGet(a).t);
      const keys = [...new Set([...p.n, ...wrong, ...recent])].slice(0, 12), deck = await wordsOf(keys);
      const lesson = await ensureLessonLoaded(nextLesson(knownByLesson()).id); // người mới chưa đủ từ thì mượn từ của bài đang học
      ALL_VOCAB.filter((v) => v.lessonId === lesson.id && !keys.includes(v.key)).slice(0, Math.max(0, 8 - deck.length)).forEach((v) => deck.push(v));
      const over = () => finishToday('g');
      window.addEventListener('hsk:game-end', over, { once: true });
      await playWith(g, deck, () => { window.removeEventListener('hsk:game-end', over); again(); });
    } catch (e) {
      console.error(e);
      const err = panel.querySelector('.gs-error'); err.hidden = false; err.textContent = 'Không tải được game. Kiểm tra mạng rồi thử lại, hoặc bỏ qua phần này.';
    }
    btn.disabled = false; btn.textContent = 'Chơi một ván';
  });
}
function playWith(g, deck, exit) {
  const pref = readJson(`hsk_game_setup_${Object.keys(GAMES).find((k) => GAMES[k] === g)}`) || {};
  return startGame(g, deck, { diff: pref.diff || 'normal', pinyin: pref.pinyin !== false, exit });
}

function todayDone(panel, plan, done, again) {
  const p = readToday(), left = dueKeys().length, tomorrow = dueKeys(dayNo() + 1).length;
  const learned = (p.n || []).filter(isKnown).length;
  const none = Object.values(p.done).every((s) => s === 2); // bỏ qua cả bài thì không khen
  panel.innerHTML = `<div class="td-hanzi hanzi">${none ? '明天见！' : left ? '好！' : '太棒了！'}</div>
    <h2>${none ? 'Hẹn bạn ngày mai' : 'Xong bài hôm nay'}</h2>
    <p>${learned ? `Bạn vừa học ${learned} từ mới. ` : ''}${left ? `Vẫn còn ${left} từ đến hạn, ôn nốt ở phần Ôn tập bên dưới nếu có thời gian.` : tomorrow ? `Ngày mai có ${tomorrow} từ cần ôn.` : 'Ngày mai chưa có từ nào cần ôn.'}</p>
    <div class="td-row center"><a class="td-cta" href="#/home">Về trang chủ</a><button type="button" class="td-link" id="tdGrammar">Xem lại ngữ pháp</button></div>`;
  document.getElementById('tdGrammar').addEventListener('click', () => todayGrammar(panel, p, again, again, true));
  if (!none && window.HSKInstall) window.HSKInstall.invite(panel);
}

/* ===== Phiên lật thẻ: từ nào quên thì quay lại ở cuối phiên cho tới khi nhớ, chỉ tính điểm lần đầu ===== */
function startCardRun(words, { title, grade, done, then }) { // then: nhãn nút đi tiếp sau khi xong thẻ, bấm vào thì done nhận thêm goOn = true
  fcRun = { title, grade, done, then, total: words.length, seen: new Set(), passed: new Set(), first: 0 };
  fcDeck = words; fcIndex = 0; fcScope = 'run'; fcMode = 'hanzi';
  openFlashcardModal();
}
async function startReviewRun(words, done) {
  const gen = routeGen;
  let write = [];
  try { write = await writeWords(words.map((v) => v.key)); } catch (e) { /* không tải được thì chỉ ôn thẻ */ }
  if (gen !== routeGen) return;
  startCardRun(words, {
    title: 'Ôn tập',
    then: write.length && `Viết ${write.length} từ`,
    done: (finished, goOn) => { if (goOn) startWriteRun(write, { test: true, done: () => done(finished) }); else done(finished); },
    grade: (v, ok, first) => {
      if (first) srsGrade(v.key, ok, { strong: true });
      if (ok) setKnown(v.key, true);
    },
  });
}

/* ===== Phần Ôn tập ở cuối trang Bài hôm nay (địa chỉ cũ #/review mở thẳng tới đây): ôn nốt từ còn lại, kiểm tra viết, lịch 7 ngày ===== */
function paintReview(now) { // now: phần đang làm của bài hôm nay; đang ở phần ôn từ thì nút ôn đã có ở trên
  const box = document.getElementById('tdReview');
  if (!box) return;
  const today = dayNo(), due = dueKeys().length, all = srsKeys((r) => r.d > 0);
  const days = Array.from({ length: 7 }, (_, i) => (i ? srsKeys((r) => r.d === today + i).length : due)), top = Math.max(...days, 1);
  const name = (i) => (i === 0 ? 'Nay' : i === 1 ? 'Mai' : ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][(new Date().getDay() + i) % 7]);
  const size = Math.min(due, REVIEW_MAX), writeDue = writeDueKeys().length, toWrite = writeDue || srsKeys((r) => r.d > 0 && !r.e).length;
  box.innerHTML = `
    <h2 class="td-review-title">Ôn tập</h2>
    <p class="td-review-note">${all.length ? 'Nhớ thì lần sau hỏi lại sau 1, 3, 7, 16 ngày rồi xa hơn. Quên thì mai hỏi lại ngay.' : 'Bạn chưa có từ nào trong lịch. Học từ mới hoặc đánh dấu từ đã thuộc, web sẽ tự hẹn ngày ôn.'}</p>
    ${due && now !== 'r' ? `<section class="td-panel td-write">
      <div><h2>Còn ${due} từ đến hạn</h2>
      <p>Lật thẻ rồi viết lại vài từ từ trí nhớ.</p></div>
      <button type="button" class="btn btn-ghost" id="rvStart">${REVIEW_ICON_SVG} Ôn ${size} từ</button>
    </section>` : ''}
    ${toWrite ? `<section class="td-panel td-write">
      <div><h2>${writeDue ? `${writeDue} từ cần viết lại` : 'Bạn còn viết được không?'}</h2>
      <p>Nhìn pinyin và nghĩa rồi tự viết chữ, web chấm từng nét.</p></div>
      <button type="button" class="btn btn-ghost" id="rvWrite">${PENCIL_ICON_SVG} Kiểm tra viết</button>
    </section>` : ''}
    ${all.length ? `<section class="td-week" aria-label="Số từ cần ôn 7 ngày tới">
      <h3>7 ngày tới</h3>
      <ol>${days.map((n, i) => `<li${i ? '' : ' class="now"'}><b>${n}</b><i style="height:${n ? Math.max(6, (n / top) * 84) : 2}px"></i><span>${name(i)}</span></li>`).join('')}</ol>
      <p>${all.length} từ đang nằm trong lịch ôn.</p>
    </section>` : ''}`;
  // Ôn xong chỉ vẽ lại phần này, để không mất bài đang làm dở ở trên (câu đang chép, từ đang học).
  const gen = routeGen, over = () => { if (gen === routeGen) { if (now) paintReview(now); else route(); } };
  const wire = (id, load, run) => {
    const btn = document.getElementById(id), label = btn && btn.innerHTML;
    if (btn) btn.addEventListener('click', async () => {
      btn.disabled = true;
      try {
        const words = await load();
        if (gen !== routeGen) return;
        btn.disabled = false; btn.innerHTML = label;
        if (words.length) run(words); else over();
      } catch (e) { btn.disabled = false; btn.textContent = 'Không tải được từ, bấm để thử lại'; }
    });
  };
  wire('rvStart', () => dueWords(REVIEW_MAX), (words) => startReviewRun(words, over));
  wire('rvWrite', () => writeWords(srsKeys((r) => r.d > 0 && !r.e).sort((a, b) => srsGet(b).s - srsGet(a).s)), (words) => startWriteRun(words, { test: true, done: over }));
}

/* ===== Trang Từ hay sai ===== */
async function renderMistakes(main) {
  const gen = routeGen, keys = mistakeKeys().sort((a, b) => srsGet(b).w - srsGet(a).w || srsGet(b).t - srsGet(a).t);
  let words = [];
  if (keys.length) {
    main.innerHTML = '<div class="main-inner"><div class="empty-state">Đang tải…</div></div>';
    try { words = await wordsOf(keys); } catch (e) { if (gen === routeGen) main.querySelector('.empty-state').textContent = 'Không tải được danh sách từ. Kiểm tra mạng rồi mở lại trang này.'; return; }
    if (gen !== routeGen) return;
  }
  const again = () => { if (gen === routeGen) route(); }, enough = words.length >= 3;
  main.innerHTML = `
    <div class="main-inner td">
      <div class="section-title">${MISTAKE_ICON_SVG} Từ hay sai</div>
      <p class="page-desc">Từ bạn trả lời sai ở trò chơi, quiz, nghe chép và ôn tập tự vào đây. Trả lời đúng đủ số lần thì từ tự ra khỏi sổ.</p>
      ${words.length ? `
        <div class="ms-go">
          <button type="button" class="td-cta" id="msCards">Ôn ${words.length} từ bằng thẻ</button>
          ${Object.entries(GAMES).map(([id, g]) => `<button type="button" class="ms-game" data-game="${id}"${enough ? '' : ' disabled'}><img src="${gameCover(g)}" alt="" width="96" height="54">${g.title}</button>`).join('')}
        </div>
        ${enough ? '' : '<p class="page-desc ms-note">Cần ít nhất 3 từ để chơi game.</p>'}
        <p class="gs-error" role="alert" hidden></p>
        <div class="vocab-card-list">${words.map((v) => vocabRowHtml(v, { note: `Đúng thêm ${srsGet(v.key).w} lần` })).join('')}</div>`
    : '<div class="empty-state">Sổ đang trống. Chơi game, làm quiz hoặc chép chính tả, từ nào sai sẽ hiện ở đây.</div>'}
    </div>`;
  if (!words.length) return;
  attachVocabRowEvents(main);
  document.getElementById('msCards').addEventListener('click', () => { const deck = words.slice(); shuffle(deck); startReviewRun(deck, again); });
  main.querySelectorAll('.ms-game').forEach((b) => b.addEventListener('click', async () => {
    const all = main.querySelectorAll('.ms-game'), err = main.querySelector('.gs-error');
    all.forEach((x) => { x.disabled = true; }); err.hidden = true;
    try { await playWith(GAMES[b.dataset.game], words.slice(), again); } catch (e) { console.error(e); err.hidden = false; err.textContent = 'Không tải được game. Kiểm tra mạng rồi thử lại.'; }
    all.forEach((x) => { x.disabled = false; });
  }));
}

/* ===== Số đếm trên thanh bên, vẽ lại khi dữ liệu đổi từ nơi khác ===== */
function paintSrsBadges() {
  [['today', dueKeys().length], ['mistakes', mistakeKeys().length]].forEach(([nav, n]) => {
    const el = document.querySelector(`[data-nav="${nav}"]`);
    if (!el) return;
    let b = el.querySelector('.nav-count');
    if (!b) { b = document.createElement('b'); b.className = 'nav-count'; el.append(b); }
    b.textContent = n; b.hidden = !n;
  });
}
function repaintSrs() {
  const busy = document.querySelector('.modal-overlay.show, .g3') || (document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName));
  if (!LESSONS.length || busy) return;
  if (/^#?\/?(home|mistakes)?$/.test(location.hash)) route();
  else { const p = readToday(), st = todayStatus(p); paintReview((TODAY_STEPS.find(([id]) => !st[id]) || [])[0]); } // bài hôm nay đang làm dở thì chỉ vẽ lại phần ôn tập
}
function reloadSrs() {
  const old = JSON.stringify([srsMap, readToday.last]);
  srsMap = readJson(SRS_KEY) || {};
  readToday.last = localStorage.getItem(TODAY_KEY);
  srsSeed();
  if (JSON.stringify([srsMap, readToday.last]) !== old) repaintSrs();
}
window.addEventListener('hsk:cloud-synced', reloadSrs);
window.addEventListener('storage', (e) => { if (e.key === SRS_KEY || e.key === TODAY_KEY) reloadSrs(); });
// Trang để mở qua đêm: sang ngày mới thì đếm lại.
let srsDay = dayNo();
document.addEventListener('visibilitychange', () => { if (!document.hidden && dayNo() !== srsDay) { srsDay = dayNo(); paintSrsBadges(); repaintSrs(); } });
