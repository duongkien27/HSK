/* Ngữ pháp trong Bài học hôm nay và bài tập ngữ pháp. Nạp sau srs.js, dùng chung các hàm của app.js và srs.js.

   Câu hỏi ở data/grammar-quiz.json, khoá "bài__thứ tự", mỗi điểm ngữ pháp có hai câu:
   - f: điền từ. q: câu có "_" ở chỗ trống, a: đáp án (hai chỗ trống thì nối bằng "……"), w: 3 lựa chọn sai
   - s: sắp xếp. c: các mảnh theo đúng thứ tự, e: dấu cuối câu, alt: thứ tự khác cũng đúng
   Lịch ôn lưu riêng ở hskN_gram_v1, cùng dạng "bậc,ngày,lúc,sai" với lịch từ vựng (xem srs.js). */
const GRAM_KEY = KNOWN_KEY.replace('known', 'gram');
const GRAM_GAPS = [1, 3, 7, 16, 35, 90];
const GRAMMAR_PER_DAY = 3, GRAMMAR_DUE_MAX = 5;

/* ===== Lịch ôn ===== */
const gramRec = (map, key) => { const [s, d, t, w] = (map[key] || '0,0,0,0').split(',').map(Number); return { s, d, t, w }; };
function gramGrade(key, ok) {
  const map = readJson(GRAM_KEY) || {}, r = gramRec(map, key), today = dayNo();
  if (ok) {
    r.w = Math.max(0, r.w - 1);
    if (r.d <= today) { r.s = Math.min(r.s + 1, GRAM_GAPS.length - 1); r.d = today + GRAM_GAPS[r.s]; }
  } else { r.w = Math.min(9, r.w + 1); r.s = 0; r.d = today + 1; }
  map[key] = [r.s, r.d, Math.max(Math.floor(Date.now() / 1000), r.t + 1), r.w].join(',');
  writeJson(GRAM_KEY, map);
}
/* Xáo ngữ pháp từ đầu tới bài đang học, mỗi ngày bắt đầu từ một chỗ khác. Hạt giống là số thứ tự ngày nên hai máy ra cùng kết quả. */
function shuffledGrammar(day) {
  const a = LESSONS.slice(0, LESSONS.indexOf(nextLesson(knownByLesson())) + 1).flatMap((l) => Array.from({ length: l.grammarCount }, (_, i) => `${l.id}__${i}`));
  const round = Math.max(1, Math.floor(a.length / GRAMMAR_PER_DAY));
  let s = Math.imul(Math.floor(day / round) + 1, 0x9e3779b1);
  for (let i = a.length - 1; i > 0; i--) {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    const j = ((t ^ (t >>> 14)) >>> 0) % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  const at = (day % round) * GRAMMAR_PER_DAY;
  return [...a.slice(at), ...a.slice(0, at)];
}
/* Điểm đến hạn trước (điểm hay sai lên đầu), còn chỗ thì thêm điểm chưa học, học hết rồi thì ôn sớm điểm gần hạn nhất. */
function gramPicks(day = dayNo()) {
  const map = readJson(GRAM_KEY) || {}, all = shuffledGrammar(day), rec = (k) => gramRec(map, k);
  const learned = all.filter((k) => rec(k).d > 0).sort((a, b) => rec(a).d - rec(b).d);
  const due = learned.filter((k) => rec(k).d <= day).sort((a, b) => rec(b).w - rec(a).w || rec(a).d - rec(b).d).slice(0, GRAMMAR_DUE_MAX);
  const rest = [...all.filter((k) => !rec(k).d), ...learned.filter((k) => rec(k).d > day)];
  return due.concat(rest.slice(0, Math.max(0, GRAMMAR_PER_DAY - due.length)));
}
async function grammarOf(keys) {
  const lessons = await Promise.all(keys.map((k) => ensureLessonLoaded(parseInt(k, 10))));
  return keys.map((key, n) => ({ key, id: parseInt(key, 10), g: lessons[n] && lessons[n].grammar[Number(key.split('__')[1])] })).filter((x) => x.g);
}

/* ===== Phần Ôn ngữ pháp của Bài học hôm nay: xem giải thích các điểm mới rồi làm bài tập ===== */
let grammarSeen = { d: 0, i: 0 }; // đang xem điểm thứ mấy, để đi đặt câu ở bài học rồi quay lại không phải xem từ đầu
async function todayGrammar(panel, p, done, again, readOnly = false) {
  if (grammarSeen.d !== dayNo()) grammarSeen = { d: dayNo(), i: 0 };
  panel.innerHTML = '<div class="empty-state">Đang tải ngữ pháp…</div>';
  let points;
  try {
    points = await grammarOf(p.m || gramPicks());
    if (!readOnly) await loadGrammarQuiz();
  } catch (e) { panel.innerHTML = '<p>Không tải được ngữ pháp. Kiểm tra mạng rồi mở lại trang này.</p>'; return; }
  if (!panel.isConnected) return;
  // Điểm đã học thì thử nhớ lại luôn, sai mới xem giải thích.
  const map = readJson(GRAM_KEY) || {}, cards = readOnly ? points : points.filter((x) => !gramRec(map, x.key).d);
  const quiz = () => {
    grammarSeen.i = cards.length;
    runGrammarQuiz(panel, points, { end: 'Xong, sang phần tiếp theo', done });
  };
  const show = () => {
    const i = grammarSeen.i, x = cards[i], last = i >= cards.length - 1;
    panel.innerHTML = `
      <div class="td-count">${readOnly ? 'Ngữ pháp' : 'Ngữ pháp mới'} ${i + 1}/${cards.length}</div>
      ${grammarCardHtml(x.g, `<a class="td-link" href="#/lesson/${x.id}/grammar">Đặt câu luyện tập ở bài ${x.id}</a>`)}
      <div class="td-row">
        ${i ? '<button type="button" class="btn btn-ghost" id="tdPrev">Điểm trước</button>' : '<span></span>'}
        <button type="button" class="td-cta" id="tdNext">${!last ? 'Điểm tiếp theo' : readOnly ? 'Xem xong' : 'Làm bài tập'}</button>
      </div>`;
    attachVocabRowEvents(panel);
    const go = (n) => { grammarSeen.i = n; show(); document.getElementById('main').scrollTop = 0; };
    if (i) document.getElementById('tdPrev').addEventListener('click', () => go(i - 1));
    document.getElementById('tdNext').addEventListener('click', () => { if (!last) go(i + 1); else if (readOnly) again(); else quiz(); });
  };
  if (readOnly) grammarSeen.i = 0;
  if (grammarSeen.i < cards.length) show(); else quiz();
}

/* ===== Bài tập ngữ pháp ===== */
let grammarQuizData = null;
function loadGrammarQuiz() {
  if (!grammarQuizData) grammarQuizData = fetchJson(`${APP_CONFIG.dataDir}grammar-quiz.json`).catch((e) => { grammarQuizData = null; throw e; });
  return grammarQuizData;
}
const bareHanzi = (s) => s.replace(/[\s，。！？、,.!?]/g, '');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

/* points: [{ key, g }]. Câu sai quay lại ở cuối cho tới khi đúng; lịch ôn chỉ tính lần trả lời đầu của cả hai câu. */
async function runGrammarQuiz(el, points, { end, done }) {
  el.innerHTML = '<div class="empty-state">Đang tải bài tập…</div>';
  let data;
  try { data = await loadGrammarQuiz(); } catch (e) { el.innerHTML = '<p>Không tải được bài tập. Kiểm tra mạng rồi mở lại trang này.</p>'; return; }
  if (!el.isConnected) return;
  const has = points.filter((x) => data[x.key]), queue = [];
  ['f', 's'].forEach((type) => { const part = has.map((x) => ({ ...x, type, q: data[x.key][type] })); shuffle(part); queue.push(...part); });
  const total = queue.length, first = {}; // key -> [đúng/sai lần đầu của từng câu]
  let passed = 0;
  if (!total) { done(); return; }

  const ask = () => {
    const x = queue.shift(), q = x.q, again = x.again;
    const full = x.type === 'f' ? q.a.split('……').reduce((s, a) => s.replace('_', a), q.q) : q.c.join('') + q.e;
    el.innerHTML = `
      <div class="td-count">Bài tập ngữ pháp, đã xong ${passed}/${total} câu${again ? '. Làm lại câu sai' : ''}</div>
      <div class="gq">
        <h2>${x.type === 'f' ? 'Chọn từ điền vào chỗ trống' : 'Xếp thành câu đúng'}</h2>
        <p class="gq-vn">${esc(q.vn)}</p>
        <div class="gq-body"></div>
        <div class="gq-fb" role="status"></div>
      </div>`;
    const body = el.querySelector('.gq-body'), fb = el.querySelector('.gq-fb');
    const answer = (ok) => {
      if (!again) {
        (first[x.key] = first[x.key] || []).push(ok);
        if (first[x.key].length === 2) gramGrade(x.key, first[x.key].every(Boolean));
      }
      if (ok) passed++; else queue.push({ ...x, again: true });
      fb.className = `gq-fb ${ok ? 'ok' : 'bad'}`;
      fb.innerHTML = `
        <strong>${ok ? 'Đúng rồi' : 'Chưa đúng'}</strong>
        <div class="gq-full"><span class="hanzi">${esc(full)}</span><button type="button" class="quiz-prompt-speak" data-speak="${encodeURIComponent(full)}" aria-label="Nghe câu này">${SPEAKER_ICON_SVG}</button></div>
        <details${ok ? '' : ' open'}><summary>${x.g.title}</summary>${grammarExplainHtml(x.g.explanation_vn).top}${grammarExplainHtml(x.g.explanation_vn).more}</details>
        <button type="button" class="td-cta" id="gqNext">${queue.length ? 'Câu tiếp theo' : 'Xem kết quả'}</button>`;
      fb.querySelector('[data-speak]').addEventListener('click', () => speak(full));
      const next = document.getElementById('gqNext');
      next.addEventListener('click', () => (queue.length ? ask() : result()));
      next.focus({ preventScroll: true });
      // Giải thích dài hơn màn hình thì đọc từ đầu, đừng nhảy thẳng xuống nút.
      fb.scrollIntoView({ block: fb.offsetHeight > document.getElementById('main').clientHeight - 24 ? 'start' : 'nearest', behavior: 'smooth' });
    };
    (x.type === 'f' ? askFill : askOrder)(body, q, answer);
    // Ở tab Ngữ pháp phía trên còn phần giới thiệu bài, phải cuộn tới đúng câu hỏi.
    if (el.closest('#tabContent')) el.scrollIntoView(); else document.getElementById('main').scrollTop = 0;
  };
  const result = () => {
    const wrong = has.filter((x) => !first[x.key].every(Boolean));
    el.innerHTML = `
      <div class="td-hanzi hanzi">${wrong.length ? '加油！' : '太棒了！'}</div>
      <h2>Đúng ngay ${has.length - wrong.length}/${has.length} điểm ngữ pháp</h2>
      ${wrong.length ? `<p>Mai web sẽ hỏi lại trong Bài hôm nay:</p><ul class="gq-wrong">${wrong.map((x) => `<li>${x.g.title}</li>`).join('')}</ul>` : '<p>Vài ngày nữa web sẽ hỏi lại để bạn nhớ lâu.</p>'}
      <button type="button" class="td-cta" id="gqEnd">${end}</button>`;
    if (el.closest('#tabContent')) el.scrollIntoView();
    document.getElementById('gqEnd').addEventListener('click', () => done());
  };
  ask();
}

function askFill(body, q, answer) {
  const opts = [q.a, ...q.w]; shuffle(opts);
  body.innerHTML = `
    <div class="gq-sentence hanzi">${esc(q.q).replace(/_/g, '<span class="gq-gap"></span>')}</div>
    <div class="gq-opts">${opts.map((o) => `<button type="button" class="quiz-option"><span class="hanzi">${esc(o)}</span></button>`).join('')}</div>`;
  const btns = [...body.querySelectorAll('.quiz-option')];
  btns.forEach((b, i) => b.addEventListener('click', () => {
    btns.forEach((x, k) => { x.disabled = true; if (opts[k] === q.a) x.classList.add('correct'); else if (k === i) x.classList.add('wrong'); });
    const parts = q.a.split('……');
    body.querySelectorAll('.gq-gap').forEach((g, k) => { g.textContent = parts[k]; });
    answer(opts[i] === q.a);
  }));
}

function askOrder(body, q, answer) {
  const right = [q.c.join(''), ...(q.alt || [])].map(bareHanzi), order = q.c.map((_, i) => i);
  do shuffle(order); while (right.includes(bareHanzi(order.map((i) => q.c[i]).join(''))));
  const picked = [];
  body.innerHTML = `
    <div class="gq-line" aria-label="Câu đang xếp"></div>
    <div class="gq-pool" aria-label="Các mảnh còn lại"></div>
    <button type="button" class="td-cta" id="gqCheck" disabled>Kiểm tra</button>`;
  const line = body.querySelector('.gq-line'), pool = body.querySelector('.gq-pool'), check = body.querySelector('#gqCheck');
  // Dấu phẩy nằm trong mảnh thì bỏ khi hiện, kẻo lộ chỗ ngắt câu.
  const chip = (i, act) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'gq-chip hanzi'; b.textContent = q.c[i].replace(/[，、]$/, ''); b.addEventListener('click', act); return b; };
  const paint = (focus) => {
    line.replaceChildren(...picked.map((i, k) => chip(i, () => { picked.splice(k, 1); paint('pool'); })));
    if (!picked.length) line.innerHTML = '<span>Bấm các mảnh bên dưới theo thứ tự</span>';
    pool.replaceChildren(...order.map((i) => {
      const b = chip(i, () => { picked.push(i); paint(picked.length === order.length ? 'check' : 'pool'); });
      if (picked.includes(i)) { b.disabled = true; }
      return b;
    }));
    check.disabled = picked.length < order.length;
    if (focus) { const f = focus === 'check' ? check : pool.querySelector('button:not(:disabled)'); if (f) f.focus({ preventScroll: true }); }
  };
  paint();
  check.addEventListener('click', () => {
    const ok = right.includes(bareHanzi(picked.map((i) => q.c[i]).join('')));
    line.classList.add(ok ? 'ok' : 'bad');
    line.querySelectorAll('button').forEach((b) => { b.disabled = true; });
    pool.remove(); check.remove();
    answer(ok);
  });
}

/* ===== Bài tập ở tab Ngữ pháp của bài học ===== */
const grammarQuizStartHtml = (lesson) => `
  <div class="gq-start">
    <p><b>Bài tập ngữ pháp</b> ${lesson.grammar.length * 2} câu điền từ và sắp xếp câu. Điểm nào sai sẽ được hỏi lại trong Bài hôm nay.</p>
    <button type="button" class="td-cta" id="gqStart">Làm bài tập</button>
  </div>`;
function lessonGrammarQuiz(el, lesson) {
  el.innerHTML = '<section class="td-panel"></section>';
  runGrammarQuiz(el.firstChild, lesson.grammar.map((g, i) => ({ key: `${lesson.id}__${i}`, g })), { end: 'Về phần ngữ pháp', done: () => renderGrammarTab(el, lesson) });
}
