/* ===== HSK Review App (shared across levels via APP_CONFIG) ===== */
const SPEAKER_ICON_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" class="icon-speaker" aria-hidden="true"><path d="M13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.508c-1.141 0-2.318.664-2.66 1.905A9.76 9.76 0 0 0 1.5 12c0 .898.121 1.768.35 2.595.341 1.24 1.518 1.905 2.659 1.905h1.93l4.5 4.5c.945.945 2.561.276 2.561-1.06V4.06ZM18.584 5.106a.75.75 0 0 1 1.06 0c3.808 3.807 3.808 9.98 0 13.788a.75.75 0 1 1-1.06-1.06 8.25 8.25 0 0 0 0-11.668.75.75 0 0 1 0-1.06Z"/><path d="M15.932 7.757a.75.75 0 0 1 1.061 0 6 6 0 0 1 0 8.486.75.75 0 0 1-1.06-1.061 4.5 4.5 0 0 0 0-6.364.75.75 0 0 1 0-1.06Z"/></svg>';
const HOME_ICON_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" class="icon-nav" aria-hidden="true"><path d="M12 2 3 10.5 5.5 10.5 5.5 21 18.5 21 18.5 10.5 21 10.5Z"/></svg>';
const BOOK_ICON_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" class="icon-nav" aria-hidden="true"><path d="M2 5 11 3 11 19 2 21Z"/><path d="M22 5 13 3 13 19 22 21Z"/></svg>';
const CARDS_ICON_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" class="icon-nav" aria-hidden="true"><rect x="7" y="2" width="13" height="9" rx="1.8" opacity="0.4"/><rect x="4" y="7" width="13" height="9" rx="1.8"/></svg>';
const CHECK_ICON_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" class="icon-ui" aria-hidden="true"><path d="M9.55 17.65 4.4 12.5l1.65-1.65 3.5 3.5 8.4-8.4 1.65 1.65Z"/></svg>';
const STAR_ICON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" class="icon-ui" aria-hidden="true"><path d="M12,3 L13.6,9.1 L20.56,9.22 L15.42,13.11 L17.29,19.28 L12,15.6 L6.71,19.28 L8.58,13.11 L3.44,9.22 L10.4,9.1 Z"/></svg>';
const EXAM_ICON_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" class="icon-nav" aria-hidden="true"><path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" opacity="0.35"/><path d="M9 12h6v1.6H9zM9 15.4h6V17H9zM9 8.6h3v1.6H9z"/></svg>';
const HEADPHONE_ICON_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" class="icon-ui" aria-hidden="true"><path d="M12 3a8 8 0 0 0-8 8v6.5a2.5 2.5 0 0 0 2.5 2.5h1A1.5 1.5 0 0 0 9 18.5v-4A1.5 1.5 0 0 0 7.5 13H6v-2a6 6 0 0 1 12 0v2h-1.5a1.5 1.5 0 0 0-1.5 1.5v4a1.5 1.5 0 0 0 1.5 1.5h1a2.5 2.5 0 0 0 2.5-2.5V11a8 8 0 0 0-8-8Z"/></svg>';
const CROSS_ICON_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" class="icon-ui" aria-hidden="true"><path d="M6.4 4.98 12 10.59l5.6-5.61L19.02 6.4 13.41 12l5.61 5.6-1.42 1.42L12 13.41l-5.6 5.61-1.42-1.42L10.59 12 4.98 6.4Z"/></svg>';
const CLOCK_ICON_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" class="icon-ui" aria-hidden="true"><circle cx="12" cy="12" r="9.5" opacity="0.3"/><path d="M12 6.5a1 1 0 0 1 1 1V12l3.2 2.1a1 1 0 1 1-1.1 1.67L11.4 13.3A1 1 0 0 1 11 12.5V7.5a1 1 0 0 1 1-1Z"/></svg>';
const MIC_ICON_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" class="icon-speaker" aria-hidden="true"><path d="M12 14.5a3.5 3.5 0 0 0 3.5-3.5V5a3.5 3.5 0 1 0-7 0v6a3.5 3.5 0 0 0 3.5 3.5Z"/><path d="M6 10.25a.9.9 0 0 0-1.8 0V11a7.8 7.8 0 0 0 6.9 7.75V21H8.6a.9.9 0 0 0 0 1.8h6.8a.9.9 0 0 0 0-1.8h-2.5v-2.25A7.8 7.8 0 0 0 19.8 11v-.75a.9.9 0 0 0-1.8 0V11a6 6 0 0 1-12 0v-.75Z"/></svg>';
const PENCIL_ICON_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" class="icon-ui" aria-hidden="true"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25Z"/><path d="M20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83Z"/></svg>';
const GAME_ICON_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" class="icon-nav" aria-hidden="true"><path d="M6.5 6h11a4.5 4.5 0 0 1 4.44 5.26l-.9 5.3a3 3 0 0 1-5.39 1.2L14.4 16H9.6l-1.25 1.76a3 3 0 0 1-5.39-1.2l-.9-5.3A4.5 4.5 0 0 1 6.5 6Z" opacity="0.35"/><path d="M7 9.5h1.6v1.6H10v1.6H8.6V14H7v-1.3H5.4v-1.6H7Z"/><circle cx="16" cy="10.2" r="1.1"/><circle cx="18.2" cy="12.4" r="1.1"/></svg>';
const HEART_ICON_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21s-6.7-4.2-9.3-8.3C1 10 1.7 6.6 4.6 5.1c2.4-1.3 5-0.4 6.4 1.6l1 1.4 1-1.4c1.4-2 4-2.9 6.4-1.6 2.9 1.5 3.6 4.9 1.9 7.6C18.7 16.8 12 21 12 21Z"/></svg>';

// Lịch sử các lần làm bài thi thử trực tiếp — khi đồng bộ, firebase-sync.js
// CHỈ ĐẨY LÊN đúng các lần mới (không ghi đè toàn bộ, để không mất lượt thi
// vừa làm ở thiết bị khác), và hợp lại (local + cloud, theo "date") khi tải
// về, chỉ giữ 20 lần gần nhất.
const MOCK_EXAM_RESULTS_KEY = 'hsk_mock_exam_results_v1';
function saveMockExamResult(result) {
  let list = [];
  try { list = JSON.parse(localStorage.getItem(MOCK_EXAM_RESULTS_KEY)) || []; } catch (e) { list = []; }
  list.push(result);
  if (list.length > 20) list = list.slice(list.length - 20);
  try { localStorage.setItem(MOCK_EXAM_RESULTS_KEY, JSON.stringify(list)); } catch (e) { /* storage unavailable */ }
  window.dispatchEvent(new CustomEvent('hsk:mock-exam-result'));
}
/* ===== Lazy per-lesson data loading =====
   APP_CONFIG.dataDir points at a folder containing manifest.json (lesson
   metadata + counts, small) and lessons/{id}.json (full vocab/grammar/texts
   for that lesson, fetched only when the lesson is actually opened). This
   keeps the initial page load down to the manifest instead of the whole
   level's data. */
let LESSONS = [];
let POS_TABLE = [];
const ALL_VOCAB = [];
const lessonLoadPromises = new Map();

function fetchJson(url) {
  // cache: 'no-store' — không chỉ dựa vào header Cache-Control: no-cache của
  // Firebase Hosting (chỉ áp dụng cho các lần tải MỚI sau khi deploy; bản đã
  // lỡ lưu trong cache trình duyệt từ TRƯỚC đó vẫn dùng lại cho tới khi hết
  // hạn, nên sửa data xong vẫn có người thấy bản cũ) — mà buộc trình duyệt
  // luôn hỏi lại server mỗi lần, bỏ qua hẳn mọi bản đã cache trước đó.
  return fetch(url, { cache: 'no-store' }).then(res => {
    if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`);
    return res.json();
  });
}

function vocabEntry(v, lesson, i) {
  return { ...v, lessonId: lesson.id, lessonTitleVn: lesson.title_vn, key: `${lesson.id}__${i}__${v.hanzi}` };
}

function populateAllVocab(lesson) {
  lesson.vocab.forEach((v, i) => ALL_VOCAB.push(vocabEntry(v, lesson, i)));
}

async function loadManifest() {
  const manifest = await fetchJson(APP_CONFIG.dataDir + 'manifest.json');
  POS_TABLE = manifest.pos_table;
  LESSONS = manifest.lessons.map(l => ({ ...l, vocab: [], grammar: [], texts: [], _loaded: false }));
}

/* Fetches lessons/{id}.json once and fills it into the matching LESSONS
   stub in place, so every existing reference to that lesson object sees
   the real vocab/grammar/texts arrays once this resolves. Concurrent calls
   for the same id share one in-flight fetch. */
function ensureLessonLoaded(id) {
  const lesson = LESSONS.find(l => l.id === id);
  if (!lesson) return Promise.resolve(undefined);
  if (lesson._loaded) return Promise.resolve(lesson);
  if (!lessonLoadPromises.has(id)) {
    lessonLoadPromises.set(id, fetchJson(`${APP_CONFIG.dataDir}lessons/${id}.json`).then(data => {
      lesson.vocab = data.vocab;
      lesson.grammar = data.grammar;
      lesson.texts = data.texts;
      lesson._loaded = true;
      populateAllVocab(lesson);
      return lesson;
    }));
  }
  return lessonLoadPromises.get(id);
}

function ensureAllLessonsLoaded() {
  return Promise.all(LESSONS.filter(l => !l._loaded).map(l => ensureLessonLoaded(l.id)));
}

function totalVocabCount() { return LESSONS.reduce((s, l) => s + l.vocabCount, 0); }
function totalGrammarCount() { return LESSONS.reduce((s, l) => s + l.grammarCount, 0); }
function totalTextsCount() { return LESSONS.reduce((s, l) => s + l.textsCount, 0); }

/* ===== Known-word tracking (localStorage) ===== */
const KNOWN_KEY = APP_CONFIG.storageKey;
function loadKnown() {
  try { return JSON.parse(localStorage.getItem(KNOWN_KEY)) || {}; }
  catch (e) { return {}; }
}
let knownMap = loadKnown();
function isKnown(key) { return !!knownMap[key]; }
function setKnown(key, known) {
  if (isKnown(key) === known) return;
  knownMap = loadKnown(); // tab khác hoặc lần đồng bộ vừa rồi có thể đã thêm từ
  if (known) knownMap[key] = true;
  else delete knownMap[key];
  localStorage.setItem(KNOWN_KEY, JSON.stringify(knownMap));
  paintLessonProgress();
}
function toggleKnown(key) {
  const known = !isKnown(key);
  setKnown(key, known);
  srsStar(key, known);
}
// Dữ liệu từ đã thuộc đổi ở nơi khác (Firestore, tab khác, quay lại bằng nút Back).
function refreshKnown() {
  const fresh = loadKnown(), a = Object.keys(fresh), same = a.length === knownCount() && a.every(k => knownMap[k]);
  knownMap = fresh;
  if (same || !LESSONS.length || !document.querySelector('.lesson-item')) return;
  paintLessonProgress();
  if (/^#?\/?(home)?$/.test(location.hash)) { route(); return; }
  document.querySelectorAll('.vocab-row[data-key]').forEach(paintKnownRow);
}
window.addEventListener('hsk:cloud-synced', refreshKnown);
window.addEventListener('storage', e => { if (e.key === KNOWN_KEY) refreshKnown(); });
window.addEventListener('pageshow', e => { if (e.persisted) refreshKnown(); });
function paintKnownRow(row) {
  const known = isKnown(row.getAttribute('data-key')), btn = row.querySelector('.know-toggle');
  row.classList.toggle('known', known);
  if (!btn) return;
  btn.innerHTML = known ? CHECK_ICON_SVG : STAR_ICON_SVG;
  btn.style.background = known ? '#e1f3e4' : 'var(--line)';
  btn.style.color = known ? 'var(--green)' : 'var(--muted)';
}
function knownCount() { return Object.keys(knownMap).length; }

/* ===== Speech synthesis ===== */
// macOS/iOS ship a set of "novelty" fun-effect voices (Eddy, Flo, Grandma,
// Grandpa, Reed, Rocko, Sandy, Shelley, Albert, Bells, Boing, Bubbles, ...)
// that are listed for every language, incl. zh-CN. If we pick the first
// zh-CN match blindly we often land on one of these instead of a normal
// voice, which sounds bizarre rather than just "robotic". Explicitly
// deprioritize them and prefer a real Chinese voice, favoring
// Enhanced/Premium quality if the user has downloaded one.
const NOVELTY_VOICE_NAMES = ['eddy', 'flo', 'grandma', 'grandpa', 'reed', 'rocko', 'sandy', 'shelley',
  'albert', 'bad news', 'bahh', 'bells', 'boing', 'bubbles', 'cellos', 'good news', 'jester',
  'organ', 'superstar', 'trinoids', 'whisper', 'wobble', 'zarvox'];

function pickChineseVoice(voices) {
  const zhVoices = voices.filter(v => v.lang === 'zh-CN') .concat(voices.filter(v => v.lang && v.lang.startsWith('zh') && v.lang !== 'zh-CN'));
  const normal = zhVoices.filter(v => !NOVELTY_VOICE_NAMES.some(n => v.name.toLowerCase().includes(n)));
  const pool = normal.length ? normal : zhVoices;
  if (!pool.length) return null;
  // Prefer higher-quality downloaded voices (Enhanced/Premium) if available.
  const premium = pool.find(v => /premium/i.test(v.name));
  if (premium) return premium;
  const enhanced = pool.find(v => /enhanced/i.test(v.name));
  if (enhanced) return enhanced;
  // Otherwise prefer the standard "Tingting" (zh-CN default) voice over others.
  const tingting = pool.find(v => /tingting/i.test(v.name));
  return tingting || pool[0];
}

function speak(text) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'zh-CN';
  u.rate = 0.85;
  const voice = pickChineseVoice(window.speechSynthesis.getVoices());
  if (voice) u.voice = voice;
  window.speechSynthesis.speak(u);
}

/* ===== State ===== */
const state = { searchQuery: '' };

/* ===== Router ===== */
function currentHash() { return location.hash || '#/home'; }
function parseRoute() {
  const h = currentHash().replace(/^#\//, '');
  const parts = h.split('/').filter(Boolean);
  return parts;
}

let routeGen = 0;

async function route() {
  const myGen = ++routeGen;
  let parts = parseRoute();
  const main = document.getElementById('main');
  closeMobileSidebar();

  // Chưa đăng nhập chỉ xem được trang chủ cấp độ (auth-gate.js).
  if (parts.length && parts[0] !== 'home' && !HSKGate.allowed()) {
    if (HSKGate.waiting()) { main.innerHTML = '<div class="main-inner"><div class="empty-state">Đang kiểm tra đăng nhập…</div></div>'; return; } // hsk:gate sẽ gọi lại
    const wanted = location.hash;
    HSKGate.ask(() => { location.hash = wanted; });
    history.replaceState(null, '', '#/home');
    parts = [];
  }

  // Khi đang làm bài thi thử, thanh "Nộp bài" cố định cuối màn hình che mất
  // nút nổi Hỏi AI / Góp ý (cả 2 cũng cố định cuối màn hình) — đánh dấu ở
  // <body> để CSS đẩy 2 nút đó lên cao hơn, tránh chồng lấp (xem style.css).
  document.body.classList.toggle('mock-exam-live-page', parts[0] === 'mock-exam' && parts[1] === 'live');

  if (parts[0] === 'lesson' && parts[1]) {
    const id = parseInt(parts[1], 10);
    const tab = parts[2] || 'vocab';
    const lesson = LESSONS.find(l => l.id === id);
    if (lesson) {
      highlightNav(`lesson-${id}`);
      if (!lesson._loaded) {
        main.innerHTML = `<div class="main-inner"><div class="empty-state">Đang tải bài học…</div></div>`;
        await ensureLessonLoaded(id);
        if (myGen !== routeGen) return; // a newer navigation took over while we were fetching
      }
      renderLesson(main, lesson, tab);
      return;
    }
  }
  if (parts[0] === 'vocab-all') {
    highlightNav('vocab-all');
    main.innerHTML = `<div class="main-inner"><div class="empty-state">Đang tải toàn bộ từ vựng…</div></div>`;
    await ensureAllLessonsLoaded();
    if (myGen !== routeGen) return;
    renderVocabAll(main);
    return;
  }
  if (parts[0] === 'today' || parts[0] === 'review') { highlightNav('today'); renderToday(main, parts[0] === 'review'); return; }
  if (parts[0] === 'mistakes') { highlightNav('mistakes'); renderMistakes(main); return; }
  if (parts[0] === 'flashcard') { renderFlashcardSetup(main); highlightNav('flashcard'); return; }
  if (parts[0] === 'mock-exam' && parts[1] === 'live') { renderMockExamLive(main); highlightNav('mock-exam'); return; }
  if (parts[0] === 'mock-exam' && parts[1] === 'fill' && typeof renderFill === 'function') { highlightNav('mock-exam'); renderFill(main, parts[2]); return; } // fill-passage.js, chỉ HSK4
  if (parts[0] === 'mock-exam' && parts[1] === 'essay' && typeof renderEssays === 'function') { highlightNav('mock-exam'); renderEssays(main, parts[2]); return; } // essays.js, chỉ HSK4
  if (parts[0] === 'mock-exam') { renderMockExam(main); highlightNav('mock-exam'); return; }
  if (parts[0] === 'games' && GAMES[parts[1]]) { renderGameSetup(main, parts[1]); highlightNav('games'); return; }
  if (parts[0] === 'games') { renderGamesHub(main); highlightNav('games'); return; }
  renderHome(main); highlightNav('home');
}
/* #main là vùng cuộn dùng chung cho mọi màn nên phải tự đưa về đầu khi sang màn khác.
   Đổi tab trong cùng một bài thì giữ nguyên chỗ, chỉ kéo lên nếu hàng tab đã trôi khỏi màn hình. */
window.addEventListener('hashchange', (e) => {
  const main = document.getElementById('main'), tabs = main.querySelector('.tabs');
  const lesson = (url) => (url.match(/#\/lesson\/\d+/) || [])[0];
  const same = tabs && lesson(e.newURL) && lesson(e.newURL) === lesson(e.oldURL);
  const top = same ? main.scrollTop + tabs.getBoundingClientRect().top - main.getBoundingClientRect().top - 12 - (parseFloat(getComputedStyle(main).scrollPaddingTop) || 0) : 0;
  if (main.scrollTop > top) main.scrollTop = top;
  route();
});

window.addEventListener('hsk:gate', () => { if (LESSONS.length && document.querySelector('.lesson-item') && !/^#?\/?(home)?$/.test(location.hash)) route(); });

function highlightNav(key) {
  document.querySelectorAll('.nav-item, .lesson-item').forEach(el => el.classList.remove('active'));
  const el = document.querySelector(`[data-nav="${key}"]`);
  if (el) el.classList.add('active');
}

/* ===== Sidebar lesson list ===== */
function buildSidebar() {
  const list = document.getElementById('lessonList');
  list.innerHTML = LESSONS.map(l => `
    <a href="#/lesson/${l.id}/vocab" class="lesson-item" data-nav="lesson-${l.id}">
      <span class="lid"><b>${l.id}</b></span>
      <span class="ltitle">${l.title_vn}</span>
    </a>
  `).join('');
  const NAV_ICONS = { home: HOME_ICON_SVG, today: TODAY_ICON_SVG, mistakes: MISTAKE_ICON_SVG, 'vocab-all': BOOK_ICON_SVG, flashcard: CARDS_ICON_SVG, 'mock-exam': EXAM_ICON_SVG, games: GAME_ICON_SVG };
  document.querySelectorAll('.nav-item').forEach(el => {
    const r = el.getAttribute('data-route');
    if (r) el.setAttribute('data-nav', r);
    if (r && NAV_ICONS[r]) el.innerHTML = `${NAV_ICONS[r]} ${el.textContent.trim()}`;
  });
  paintLessonProgress();
}

/* Vòng quanh số bài đầy dần theo số từ đã thuộc, thuộc hết thì thành dấu tích. */
function paintLessonProgress() {
  const known = knownByLesson(), next = nextLesson(known);
  LESSONS.forEach(l => {
    const el = document.querySelector(`[data-nav="lesson-${l.id}"]`);
    if (!el) return;
    const n = Math.min(known[l.id] || 0, l.vocabCount), done = n === l.vocabCount;
    el.classList.toggle('done', done);
    el.classList.toggle('is-next', l === next);
    el.title = `Thuộc ${n}/${l.vocabCount} từ`;
    const lid = el.querySelector('.lid');
    lid.style.setProperty('--p', n ? Math.max(4, n / l.vocabCount * 100) : 0);
    lid.innerHTML = done ? `<b>${CHECK_ICON_SVG}</b>` : `<b>${l.id}</b>`;
  });
}

/* ===== Nút chọn cấp độ trên thanh đầu trang ===== */
const LEVELS = [['hsk1', 'HSK1', '#d6372a', 15], ['hsk2', 'HSK2', '#f5a623', 15], ['hsk3', 'HSK3', '#f5821f', 18], ['hsk4', 'HSK4 上', '#7cb342', 10], ['hsk4-2', 'HSK4 下', '#00ab45', 10]];
function setupLevelPicker() {
  const btn = document.getElementById('levelPick'), here = levelDir();
  btn.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true"><path d="M2 4.2 6 8.2 10 4.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>');
  const menu = document.createElement('nav');
  menu.className = 'level-menu';
  menu.id = 'levelMenu';
  menu.hidden = true;
  menu.setAttribute('aria-label', 'Chọn cấp độ');
  menu.innerHTML = LEVELS.map(([dir, name, color, lessons]) => `<a href="../${dir}/index.html"${dir === here ? ' aria-current="page"' : ''}><i style="background:${color}"></i><span>${name}</span><small>${dir === here ? 'Đang học' : `${lessons} bài`}</small></a>`).join('')
    + '<a class="level-menu-all" href="../index.html">Trang chọn cấp độ</a>';
  btn.closest('.topbar').appendChild(menu); // ngoài .topbar-left để không bị overflow:hidden cắt
  const show = (on) => { menu.hidden = !on; btn.setAttribute('aria-expanded', on); if (on) menu.style.left = `${btn.offsetLeft}px`; };
  btn.addEventListener('click', () => show(menu.hidden));
  menu.addEventListener('click', (e) => { const a = e.target.closest('[aria-current]'); if (a) { e.preventDefault(); show(false); } });
  document.addEventListener('click', (e) => { if (!menu.contains(e.target) && !btn.contains(e.target)) show(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { show(false); btn.focus(); } });
}

/* ===== Home ===== */
/* Băng đầu trang chủ cấp độ: slide học tiếp, rồi tới trò chơi và tính năng nổi bật. */
function homeSlides() {
  const first = LESSONS[0] ? LESSONS[0].id : 1;
  return [
    ...Object.entries(GAMES).map(([id, g]) => ({ kicker: g.kicker || 'Trò chơi 3D', title: g.title, text: g.desc, cta: 'Chơi ngay', href: `#/games/${id}`, image: gameCover(g) })),
    {
      kicker: 'Luyện thi', title: 'Đề thi thử chính thức', text: 'Đề mẫu của CTI, có file nghe, tính giờ và chấm điểm ngay trên web.', cta: 'Làm thử', href: '#/mock-exam',
      visual: '<div class="pv-exam"><i>1</i><b class="ok">A</b><b>B</b><b>C</b><i>2</i><b>A</b><b>B</b><b class="ok">C</b><i>3</i><b>A</b><b class="ok">B</b><b>C</b></div>',
    },
    {
      kicker: 'Trợ lý AI', title: 'Hỏi AI bất cứ lúc nào', text: 'Thắc mắc từ vựng, ngữ pháp hay cách học? Nhắn cho trợ lý và nhận câu trả lời ngay.', cta: 'Mở trò chuyện', action: 'chat',
      visual: '<div class="pv-chat"><p>“了” dùng khi nào vậy?</p><p>Khi việc đã xong hoặc có thay đổi, ví dụ 下雨了。</p></div>',
    },
    {
      kicker: 'Luyện nghe', title: 'Chép chính tả', text: 'Nghe từng câu trong bài khóa rồi gõ lại, xem đúng sai theo từng chữ.', cta: 'Nghe thử', href: `#/lesson/${first}/texts`,
      visual: `<div class="pv-dict"><span>${[14, 26, 38, 22, 44, 30, 18, 36, 24, 12].map(h => `<i style="height:${h}px"></i>`).join('')}</span><p>我<mark>门</mark>去学校<u>|</u></p></div>`,
    },
    {
      kicker: 'Luyện nói', title: 'Chấm thanh điệu', text: 'Đọc một từ vào micro, xem giọng mình lên xuống có khớp với thanh điệu mẫu không.', cta: 'Đọc thử', href: `#/lesson/${first}/vocab`,
      visual: '<div class="pv-tone"><svg viewBox="0 0 260 96"><path class="g" d="M20 58Q62 60 108 18M150 14Q196 34 240 84"/><path class="m" d="M20 62Q66 58 108 24M150 20Q190 44 240 78"/></svg><p><b>shí</b><b>jiàn</b></p></div>',
    },
    {
      kicker: 'Luyện viết', title: 'Đặt câu, AI chấm', text: 'Tự đặt câu với từng điểm ngữ pháp, AI chỉ ra chỗ sai và gợi ý cách sửa.', cta: 'Thử đặt câu', href: `#/lesson/${first}/grammar`,
      visual: '<div class="pv-chat"><p>我明天去了北京。</p><p>“明天” chưa xảy ra nên bỏ “了”: 我明天去北京。</p></div>',
    },
  ];
}

/* first: { title, html } là slide học tiếp, luôn đứng đầu */
function homeSlidesHtml(first) {
  const slides = homeSlides(), count = slides.length + 1;
  return `
    <section class="promo" aria-roledescription="carousel" aria-label="Học tiếp và tính năng nổi bật">
      <div class="promo-stage">
        <div class="promo-slide resume" role="group" aria-label="1 trên ${count}">${first.html}</div>
        ${slides.map((s, i) => `
          <div class="promo-slide${s.image ? ' has-image' : ''}" role="group" aria-label="${i + 2} trên ${count}">
            ${s.image ? `<img src="${s.image}" alt="" draggable="false">` : ''}
            <div class="promo-text">
              ${s.kicker ? `<div class="promo-kicker">${s.kicker}</div>` : ''}
              <h2>${s.title}</h2>
              <p>${s.text}</p>
              ${s.action ? `<button type="button" class="promo-cta" data-action="${s.action}">${s.cta}</button>` : `<a class="promo-cta" href="${s.href}">${s.cta}</a>`}
            </div>
            ${s.visual ? `<div class="promo-visual" aria-hidden="true">${s.visual}</div>` : ''}
          </div>`).join('')}
      </div>
      <div class="promo-nav">
        <button type="button" class="promo-arrow" data-step="-1" aria-label="Slide trước">‹</button>
        <div class="promo-dots">${[first, ...slides].map((s, i) => `<button type="button" data-go="${i}" aria-label="${s.title.replace(/"/g, '')}"></button>`).join('')}</div>
        <button type="button" class="promo-arrow" data-step="1" aria-label="Slide sau">›</button>
      </div>
    </section>`;
}

function startHomeSlides(root) {
  const SLIDE_MS = 6000;
  const slides = [...root.querySelectorAll('.promo-slide')];
  const dots = [...root.querySelectorAll('.promo-dots button')];
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 0;
  let held = false;

  function paint() {
    slides.forEach((s, i) => { s.classList.toggle('on', i === current); s.inert = i !== current; });
    dots.forEach((d, i) => { d.classList.toggle('on', i === current); d.toggleAttribute('aria-current', i === current); });
  }
  function go(index, dir) {
    const next = (index + slides.length) % slides.length;
    if (next === current) return;
    const from = slides[current], to = slides[next];
    current = next;
    paint();
    if (still) return;
    const opts = { duration: 480, easing: 'cubic-bezier(.3,.7,.2,1)' };
    from.animate([{ visibility: 'visible', transform: 'none' }, { visibility: 'visible', transform: `translateX(${-100 * dir}%)` }], opts);
    to.animate([{ transform: `translateX(${100 * dir}%)` }, { transform: 'none' }], opts);
  }
  paint();

  // Thời gian chờ được đếm lại sau mỗi lần chuyển; dừng khi người dùng đang xem/chạm.
  let waited = 0;
  const TICK = 250;
  const timer = setInterval(() => {
    if (!root.isConnected) { clearInterval(timer); return; }
    if (still || held || document.hidden || root.contains(document.activeElement) || document.querySelector('.modal-overlay.show')) return;
    waited += TICK;
    if (waited >= SLIDE_MS) { waited = 0; go(current + 1, 1); }
  }, TICK);
  const move = (index, dir) => { waited = 0; go(index, dir); };

  root.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') held = true; });
  root.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') held = false; });
  root.addEventListener('click', (e) => {
    const step = e.target.closest('[data-step]');
    const dot = e.target.closest('[data-go]');
    if (step) { const d = Number(step.dataset.step); move(current + d, d); }
    else if (dot) { const i = Number(dot.dataset.go); move(i, i > current ? 1 : -1); }
    else if (e.target.closest('[data-action="chat"]')) {
      const panel = document.getElementById('aiChatPanel');
      if (!panel.classList.contains('show')) document.getElementById('aiChatFab').click();
    }
    // Bấm chuột/chạm thì bỏ focus để băng chạy tiếp; điều khiển bằng bàn phím (detail = 0) thì giữ.
    if (e.detail && root.contains(document.activeElement)) document.activeElement.blur();
  });
  let start = null;
  const stage = root.querySelector('.promo-stage');
  stage.addEventListener('touchstart', (e) => { start = { x: e.touches[0].clientX, y: e.touches[0].clientY }; held = true; }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    held = false;
    const dx = e.changedTouches[0].clientX - start.x, dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) move(current + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  }, { passive: true });
  stage.addEventListener('touchcancel', () => { held = false; }, { passive: true });
}

/* Số từ đã thuộc của từng bài, lấy từ knownMap (khóa dạng "bài__thứ tự__chữ") nên đồng bộ theo tài khoản. */
function knownByLesson() {
  const n = {};
  Object.keys(knownMap).forEach(k => { const id = parseInt(k, 10); n[id] = (n[id] || 0) + 1; });
  return n;
}
/* Bài đang học: bài người học tự chọn ở Bài học hôm nay (srs.js), chưa chọn thì là bài xa nhất đã thuộc ít nhất một nửa số từ.
   Thuộc lẻ vài từ của bài sau (qua trò chơi, flashcard) không tính là đang học bài đó. home.js có bản tính y hệt. */
const halfKnown = (known, l) => !!l && (known[l.id] || 0) * 2 >= l.vocabCount;
function nextLesson(known) {
  const picked = LESSONS.findIndex(l => l.id === readToday().l);
  let at = picked >= 0 ? picked : LESSONS.reduce((m, l, i) => (halfKnown(known, l) ? i : m), 0);
  while (halfKnown(known, LESSONS[at + 1])) at++;
  return known[LESSONS[at].id] >= LESSONS[at].vocabCount ? LESSONS[at + 1] || LESSONS[at] : LESSONS[at];
}
const levelDir = () => location.pathname.split('/').filter(Boolean).find(p => /^hsk/.test(p));
// Ảnh bìa từng bài = tranh minh họa của bài khóa có câu tiêu đề (số thứ tự bài khóa, từ 1).
// Bài khóa đó không có tranh thì lấy tranh gần nội dung tiêu đề nhất trong cùng bài.
const LESSON_COVERS = { hsk1: '131311332222313', hsk2: '413212132231321', hsk3: '321224242322212311', hsk4: '3331214211', 'hsk4-2': '4342113121' };
const lessonCover = (l) => textImageSrc(l, (LESSON_COVERS[levelDir()][LESSONS.indexOf(l)] || 1) - 1);
const DOWNLOAD_ICON_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" class="icon-nav" aria-hidden="true"><path d="M4 16.5h16V20a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 20Z" opacity="0.35"/><path d="M10.9 3h2.2v8.2h3.4L12 16.6l-4.5-5.4h3.4Z"/></svg>';

function renderHome(main) {
  const known = knownByLesson(), next = nextLesson(known), started = Object.keys(known).length > 0;
  const total = totalVocabCount(), learned = knownCount(), left = next.vocabCount - (known[next.id] || 0);
  const pct = (l) => Math.min(100, Math.round((known[l.id] || 0) / l.vocabCount * 100));
  const tools = [
    ['#/flashcard', CARDS_ICON_SVG, 'Flashcard', 'Lật thẻ ôn từ'],
    ['#/games', GAME_ICON_SVG, 'Trò chơi', 'Vừa chơi vừa nhớ từ'],
    ['#/mock-exam', EXAM_ICON_SVG, 'Thi thử', 'Đề mẫu chính thức'],
    ['#/vocab-all', PENCIL_ICON_SVG, 'Tập viết', 'Viết tay hoặc in vở'],
  ];
  const lessonCard = (l) => `
    <a class="lesson-card${l === next ? ' is-next' : ''}" href="#/lesson/${l.id}/vocab">
      <img src="${lessonCover(l)}" alt="" loading="lazy" onerror="this.remove()">
      <div class="lc-body">
        <div class="lc-no">Bài ${l.id}</div>
        <div class="lc-cn hanzi">${l.title_cn}</div>
        <div class="lc-vn">${l.title_vn}</div>
        <div class="lc-prog${pct(l) === 100 ? ' done' : ''}">
          <span class="lc-bar"><i style="width:${pct(l)}%"></i></span>
          <span>${pct(l) === 100 ? `${CHECK_ICON_SVG} Thuộc hết ${l.vocabCount} từ` : `${known[l.id] || 0}/${l.vocabCount} từ`}</span>
        </div>
      </div>
    </a>`;
  const resume = `
    <div class="resume-text">
      <p class="resume-where">${!started ? `Bắt đầu bài ${next.id}` : left > 0 ? `Học tiếp bài ${next.id}` : 'Bạn đã học tới bài cuối'}</p>
      <h1 class="hanzi">${next.title_cn}</h1>
      <p class="resume-vn">${next.title_vn}</p>
      <a class="resume-cta" href="#/lesson/${next.id}/vocab">${!started ? 'Vào bài đầu tiên' : left > 0 ? `Học ${left} từ còn lại` : `Ôn lại bài ${next.id}`}</a>
      <nav class="resume-parts" aria-label="Các phần của bài ${next.id}">
        ${next.grammarCount ? `<a href="#/lesson/${next.id}/grammar">Ngữ pháp</a>` : ''}
        <a href="#/lesson/${next.id}/texts">Bài khóa</a>
        <a href="#/lesson/${next.id}/quiz">Quiz</a>
      </nav>
    </div>
    <img class="resume-scene" src="${lessonCover(next)}" alt="Tranh minh họa bài ${next.id}" onerror="this.remove()">`;
  main.innerHTML = `
    <div class="main-inner level-home">
      ${homeSlidesHtml({ title: `Bài ${next.id}`, html: resume })}

      ${homeTodayHtml()}
      <div id="rankHome"></div>

      <section class="level-prog" aria-label="Tiến độ ${APP_CONFIG.level}">
        <div class="level-prog-head"><p><strong id="homeKnownCount">${learned}</strong> / ${total} từ đã thuộc</p>
          <p class="level-size">${LESSONS.length} bài, ${totalGrammarCount()} điểm ngữ pháp, ${totalTextsCount()} bài khóa</p></div>
        <div class="level-track">${LESSONS.map(l => `<a href="#/lesson/${l.id}/vocab" style="flex-grow:${l.vocabCount}" class="${l === next ? 'on' : ''}" title="Bài ${l.id}: ${known[l.id] || 0}/${l.vocabCount} từ" aria-label="Bài ${l.id}, thuộc ${known[l.id] || 0} trên ${l.vocabCount} từ"><span><i style="width:${pct(l)}%"></i></span><b>${l.id}</b></a>`).join('')}</div>
      </section>

      <nav class="tool-row" aria-label="Luyện tập">
        ${tools.map(([href, icon, name, desc]) => `<a href="${href}">${icon}<span><strong>${name}</strong><small>${desc}</small></span></a>`).join('')}
      </nav>

      <div class="list-head">
        <h2>Bài học</h2>
        <button type="button" class="pdf-off" aria-disabled="true" onclick="showCopyrightNotice()">${DOWNLOAD_ICON_SVG} Tải giáo trình PDF</button>
      </div>
      <div class="lesson-grid">
        ${LESSONS.map(lessonCard).join('')}
      </div>

      <details class="pos-legend">
        <summary>Chú thích viết tắt từ loại</summary>
        <table class="legend-table">
          <thead><tr><th>Hán tự</th><th>Tiếng Việt</th><th>Viết tắt</th></tr></thead>
          <tbody>
            ${POS_TABLE.map(p => `<tr><td class="hanzi">${p.pos_cn}</td><td>${p.pos_vn}</td><td><strong>${p.abbr}</strong></td></tr>`).join('')}
          </tbody>
        </table>
      </details>
    </div>
  `;
  if (window.HSKRank) HSKRank.home();
  window.addSiteFooter(main);
  startHomeSlides(main.querySelector('.promo'));
}

/* ===== Đề thi thử (official CTI sample test) ===== */
function renderMockExam(main) {
  const level = APP_CONFIG.level.toLowerCase(); // hsk1 | hsk2 | hsk3 | hsk4
  const base = `../assets/mock-exams/${level}/`;
  main.innerHTML = `
    <div class="main-inner">
      <div class="hero">
        <h1>${EXAM_ICON_SVG} Đề thi thử ${APP_CONFIG.level}</h1>
        <p>Đề mẫu chính thức do Trung tâm Khảo thí Tiếng Trung Quốc tế (CTI) công bố, kèm file nghe gốc — dùng để làm quen cấu trúc đề thi thật.</p>
      </div>
      <div class="mock-exam-card">
        <div class="mock-exam-audio">
          <div class="mock-exam-audio-label">${HEADPHONE_ICON_SVG} File nghe (phần Nghe)</div>
          <audio controls preload="none" data-label="File nghe" src="${base}nghe.mp3"></audio>
        </div>
        <div class="mock-exam-actions">
          <a href="#/mock-exam/live"><button class="btn btn-primary">Làm bài thi trực tiếp trên web</button></a>
          <a href="${base}de-thi.pdf" target="_blank" rel="noopener"><button class="btn btn-ghost">Mở đề thi (PDF)</button></a>
          <button class="btn btn-ghost" id="mockExamToggleAnswer">Hiện đáp án</button>
        </div>
        <div class="mock-exam-answer" id="mockExamAnswerWrap" style="display:none;">
          <iframe src="${base}dap-an.pdf" title="Đáp án ${APP_CONFIG.level}" loading="lazy"></iframe>
        </div>
      </div>
      ${typeof fillCardHtml === 'function' ? fillCardHtml() : ''}
      ${typeof essayCardHtml === 'function' ? essayCardHtml() : ''}
      <div class="mock-exam-source">
        Nguồn: Đề thi mẫu chính thức được công bố công khai tại
        <a href="https://www.chinesetest.cn" target="_blank" rel="noopener">www.chinesetest.cn</a>
        (Chinese Test Service Website, CTI) — sử dụng phi thương mại cho mục đích ôn luyện, theo điều khoản
        <a href="https://www.chinesetest.cn/legal-notice" target="_blank" rel="noopener">Legal Notice</a> của CTI.
      </div>
    </div>
  `;
  setupAudio(main);
  const toggleBtn = document.getElementById('mockExamToggleAnswer');
  const answerWrap = document.getElementById('mockExamAnswerWrap');
  toggleBtn.addEventListener('click', () => {
    const showing = answerWrap.style.display !== 'none';
    answerWrap.style.display = showing ? 'none' : 'block';
    toggleBtn.textContent = showing ? 'Hiện đáp án' : 'Ẩn đáp án';
  });
}

/* ===== Đề thi thử — làm bài trực tiếp ===== */
function mockExamQuestionHtml(q, part, base) {
  const opts = q.options || part.sharedOptions;
  const optionsHtml = opts.map(o => {
    if (o.image) {
      return `<button type="button" class="me-opt me-opt-img" data-q="${q.id}" data-key="${o.key}">
        <img src="${base}${o.image}" alt="${o.key}"><span class="me-opt-letter">${o.key}</span>
      </button>`;
    }
    return `<button type="button" class="me-opt me-opt-text" data-q="${q.id}" data-key="${o.key}">
      <span class="me-opt-letter">${o.key}</span>
      <span class="me-opt-body"><span class="hanzi">${o.hanzi}</span>${o.pinyin ? `<span class="me-opt-pinyin">${o.pinyin}</span>` : ''}</span>
    </button>`;
  }).join('');
  let promptHtml = '';
  if (q.prompt_hanzi) {
    promptHtml = `<div class="me-prompt"><div class="hanzi">${q.prompt_hanzi}</div><div class="me-pinyin">${q.prompt_pinyin || ''}</div></div>`;
  } else if (q.passage_hanzi) {
    promptHtml = `<div class="me-prompt me-passage"><div class="hanzi">${q.passage_hanzi}</div><div class="me-pinyin">${q.passage_pinyin || ''}</div></div>
      <div class="me-prompt me-question-text"><div class="hanzi">${q.question_hanzi}</div><div class="me-pinyin">${q.question_pinyin || ''}</div></div>`;
  }
  return `
    <div class="me-question" id="meQ${q.id}" data-qid="${q.id}" data-answer="${q.answer}">
      <div class="me-q-head">Câu ${q.id}</div>
      ${promptHtml}
      <div class="me-options ${opts.some(o => o.image) ? 'me-options-img' : ''}">${optionsHtml}</div>
      <div class="me-feedback" id="meFeedback${q.id}"></div>
    </div>
  `;
}

function renderMockExamLive(main) {
  const level = APP_CONFIG.level.toLowerCase();
  const base = `../assets/mock-exams/${level}/`;
  const myGen = routeGen;
  main.innerHTML = `<div class="main-inner"><div class="empty-state">Đang tải đề thi…</div></div>`;
  fetchJson(base + 'exam.json').then(exam => {
    if (myGen !== routeGen) return; // đã chuyển trang khác trong lúc đang tải
    const answers = {};
    let submitted = false;
    let timerInterval = null;
    let secondsElapsed = 0;

    const sectionsHtml = exam.sections.map(section => `
      <div class="me-section">
        <div class="section-title">${section.label}</div>
        ${section.parts.map(part => `
          <div class="me-part">
            <div class="me-part-label">${part.label}</div>
            ${part.instruction ? `<div class="me-part-instruction">${part.instruction}</div>` : ''}
            ${part.sharedOptions && part.sharedOptions[0] && part.sharedOptions[0].image ? `
              <div class="me-shared-images">
                ${part.sharedOptions.map(o => `<div class="me-shared-img-item"><img src="${base}${o.image}" alt="${o.key}"><span>${o.key}</span></div>`).join('')}
              </div>` : ''}
            ${part.questions.map(q => mockExamQuestionHtml(q, part, base)).join('')}
          </div>
        `).join('')}
      </div>
    `).join('');

    main.innerHTML = `
      <div class="main-inner mock-exam-live">
        <div class="hero">
          <h1>${EXAM_ICON_SVG} Làm bài thi thử ${exam.level}</h1>
          <p>Làm đúng theo cấu trúc đề mẫu chính thức CTI. Nghe audio bên dưới cho phần Nghe, sau đó làm phần Đọc, rồi bấm "Nộp bài" để xem kết quả. Thời gian làm bài được tính và chốt lại khi nộp bài.</p>
        </div>
        <div class="me-audio-sticky">
          <div class="mock-exam-audio-label">${HEADPHONE_ICON_SVG} Audio phần Nghe</div>
          <audio controls preload="none" data-label="Phần Nghe" id="meAudio" src="${base}${exam.audio}"></audio>
        </div>
        ${sectionsHtml}
        <div class="me-result" id="meResult" style="display:none;"></div>
        <div class="mock-exam-source" style="margin-top:14px;">
          Nguồn: ${exam.source}. <a href="https://www.chinesetest.cn" target="_blank" rel="noopener">www.chinesetest.cn</a>
        </div>
      </div>
      <div class="me-submit-bar">
        <div class="me-submit-bar-inner">
          <div class="me-submit-info">
            <div class="me-submit-progress" id="meProgress"></div>
            <div class="me-timer" id="meTimer">${CLOCK_ICON_SVG} <span id="meTimerText"></span></div>
          </div>
          <button class="btn btn-primary" id="meSubmitBtn">Nộp bài</button>
        </div>
      </div>
    `;

    setupAudio(main);
    const allQuestions = [];
    exam.sections.forEach(s => s.parts.forEach(p => p.questions.forEach(q => allQuestions.push({ ...q, sectionKey: s.key }))));

    function updateProgress() {
      const answered = Object.keys(answers).length;
      document.getElementById('meProgress').textContent = `Đã trả lời ${answered}/${allQuestions.length} câu`;
    }

    main.querySelectorAll('.me-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        if (submitted) return;
        const qid = btn.getAttribute('data-q');
        const key = btn.getAttribute('data-key');
        answers[qid] = key;
        const qEl = document.getElementById(`meQ${qid}`);
        qEl.querySelectorAll('.me-opt').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        updateProgress();
      });
    });

    function formatTime(s) {
      const m = Math.floor(s / 60);
      const sec = s % 60;
      return `${m}:${sec < 10 ? '0' : ''}${sec}`;
    }

    function updateTimerDisplay() {
      const timerText = document.getElementById('meTimerText');
      if (!timerText) return;
      timerText.textContent = formatTime(secondsElapsed);
    }

    function stopTimer() {
      if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
    }

    function startTimer() {
      updateTimerDisplay();
      timerInterval = setInterval(() => {
        if (myGen !== routeGen) { stopTimer(); return; }
        secondsElapsed++;
        updateTimerDisplay();
      }, 1000);
      const audioEl = document.getElementById('meAudio');
      if (audioEl) audioEl.play().catch(() => { /* trình duyệt chặn tự phát — người dùng tự bấm play */ });
    }

    function doSubmit() {
      if (submitted) return;
      submitted = true;
      stopTimer();
      let correctTotal = 0;
      const bySection = {};
      allQuestions.forEach(q => {
        bySection[q.sectionKey] = bySection[q.sectionKey] || { correct: 0, total: 0 };
        bySection[q.sectionKey].total++;
        const qEl = document.getElementById(`meQ${q.id}`);
        const chosen = answers[q.id];
        const isCorrect = chosen === q.answer;
        if (isCorrect) { correctTotal++; bySection[q.sectionKey].correct++; }
        qEl.querySelectorAll('.me-opt').forEach(b => {
          b.classList.add('disabled');
          const k = b.getAttribute('data-key');
          if (k === q.answer) b.classList.add('correct');
          else if (k === chosen) b.classList.add('wrong');
        });
        const fb = document.getElementById(`meFeedback${q.id}`);
        if (chosen === undefined) {
          fb.innerHTML = `<span class="me-fb-skip">Chưa trả lời — đáp án đúng: ${q.answer}</span>`;
        } else if (isCorrect) {
          fb.innerHTML = `<span class="me-fb-correct">${CHECK_ICON_SVG} Chính xác</span>`;
        } else {
          fb.innerHTML = `<span class="me-fb-wrong">${CROSS_ICON_SVG} Sai — đáp án đúng: ${q.answer}</span>`;
        }
      });
      const pct = Math.round((correctTotal / allQuestions.length) * 100);
      const resultEl = document.getElementById('meResult');
      resultEl.style.display = 'block';
      resultEl.innerHTML = `
        <div class="me-result-score">${correctTotal}/${allQuestions.length} câu đúng (${pct}%)</div>
        <div class="me-result-time">${CLOCK_ICON_SVG} Thời gian làm bài: ${formatTime(secondsElapsed)}</div>
        <div class="me-result-breakdown">
          ${Object.entries(bySection).map(([k, v]) => `<div class="me-result-row"><span>${k === 'listening' ? '听力 Nghe' : '阅读 Đọc'}</span><strong>${v.correct}/${v.total}</strong></div>`).join('')}
        </div>
      `;
      document.getElementById('meSubmitBtn').disabled = true;
      document.getElementById('meSubmitBtn').textContent = 'Đã nộp bài';
      resultEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      saveMockExamResult({
        level: exam.level,
        correct: correctTotal,
        total: allQuestions.length,
        pct,
        sections: bySection,
        elapsedSec: secondsElapsed,
        date: new Date().toISOString(),
      });
    }

    document.getElementById('meSubmitBtn').addEventListener('click', doSubmit);

    updateProgress();
    startTimer();
  }).catch(() => {
    main.innerHTML = `<div class="main-inner"><div class="empty-state">Chưa có đề thi trực tiếp cho cấp độ này.</div></div>`;
  });
}

/* ===== Luyện phát âm (pronounce/) — chỉ nạp khi bấm micro ===== */
// Từ có chữ Latin/số (vd "3D打印机") không tách được âm tiết nên không chấm.
const canPronounce = (v) => !!v.pinyin && !/[A-Za-z0-9]/.test(v.hanzi);
async function openPronounceModal(v) {
  try {
    const ui = await import(`./pronounce/ui.js${GAME_ASSET_VERSION}`);
    ui.openPronounce(v, { speak });
  } catch (e) {
    console.warn(e);
    alert('Không mở được phần luyện phát âm. Kiểm tra mạng rồi thử lại.');
  }
}

/* ===== Vocab row renderer (shared) ===== */
function vocabRowHtml(v, opts = {}) {
  const known = isKnown(v.key);
  return `
    <div class="vocab-row ${known ? 'known' : ''}" data-key="${v.key}">
      <div class="vsound">
        <button class="vspeak" data-speak="${encodeURIComponent(v.hanzi)}" title="Nghe mẫu" aria-label="Nghe mẫu">${SPEAKER_ICON_SVG}</button>
        ${canPronounce(v) ? `<button class="vspeak" data-pronounce title="Luyện phát âm" aria-label="Luyện phát âm">${MIC_ICON_SVG}</button>` : ''}
      </div>
      <div class="vhanzi hanzi">${v.hanzi}</div>
      <div class="vmid">
        <div class="vpinyin-row"><span class="vpinyin">${v.pinyin}</span>${v.pos ? `<span class="vpos" title="${v.pos}">${v.pos}</span>` : ''}</div>
        <div class="vvn">${v.vn}</div>
        ${opts.note ? `<div class="vnote">${opts.note}</div>` : ''}
      </div>
      ${opts.showLesson ? `<div class="vlesson">Bài ${v.lessonId}</div>` : ''}
      <button class="vwrite" data-write="${encodeURIComponent(v.hanzi)}" data-pinyin="${encodeURIComponent(v.pinyin)}" data-vn="${encodeURIComponent(v.vn || '')}" title="Thứ tự viết nét chữ">${PENCIL_ICON_SVG}<span class="vwrite-text">Thứ tự viết nét chữ</span></button>
      <button class="icon-btn know-toggle" data-key="${v.key}" title="Đánh dấu đã thuộc" style="background:${known ? '#e1f3e4' : 'var(--line)'}; color:${known ? 'var(--green)' : 'var(--muted)'};">${known ? CHECK_ICON_SVG : STAR_ICON_SVG}</button>
    </div>
  `;
}

function attachVocabRowEvents(container) {
  container.querySelectorAll('[data-speak]').forEach(btn => {
    btn.addEventListener('click', () => speak(decodeURIComponent(btn.getAttribute('data-speak'))));
  });
  container.querySelectorAll('[data-pronounce]').forEach(btn => {
    btn.addEventListener('click', () => {
      const v = ALL_VOCAB.find(x => x.key === btn.closest('.vocab-row').getAttribute('data-key'));
      if (v) openPronounceModal(v);
    });
  });
  container.querySelectorAll('[data-info-toggle]').forEach(btn => {
    btn.addEventListener('click', () => {
      const wrap = btn.closest('.info-wrap');
      const body = wrap && wrap.querySelector('.info-body');
      if (!body) return;
      const nowHidden = body.classList.toggle('hide-content');
      btn.classList.toggle('on', !nowHidden);
    });
  });
  container.querySelectorAll('[data-write]').forEach(btn => {
    btn.addEventListener('click', () => openStrokeModal({
      hanzi: decodeURIComponent(btn.getAttribute('data-write')),
      pinyin: decodeURIComponent(btn.getAttribute('data-pinyin')),
      vn: decodeURIComponent(btn.getAttribute('data-vn'))
    }));
  });
  container.querySelectorAll('.know-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-key');
      toggleKnown(key);
      paintKnownRow(container.querySelector(`.vocab-row[data-key="${key}"]`));
      const hc = document.getElementById('homeKnownCount');
      if (hc) hc.textContent = knownCount();
    });
  });
  container.querySelectorAll('.vocab-row').forEach(row => {
    row.addEventListener('click', e => {
      // composedPath: icon trong nút sao đã bị thay mới lúc này nên closest('button') không tìm ra nút.
      if (e.composedPath().some(n => n.tagName === 'BUTTON')) return;
      const v = ALL_VOCAB.find(x => x.key === row.getAttribute('data-key'));
      if (v) openWordModal(v);
    });
  });
}

/* ===== Vocab-all page ===== */
function renderVocabAll(main) {
  main.innerHTML = `
    <div class="main-inner">
      <div class="section-title">Tập viết</div>
      <p class="page-desc">Chọn bài rồi viết ngay trên màn hình, hoặc tạo vở để in ra giấy. Danh sách bên dưới có đủ ${ALL_VOCAB.length} từ của cấp này.</p>
      <div class="vocab-toolbar">
        <input type="search" id="vocabAllSearch" placeholder="Lọc theo Hán tự / pinyin / nghĩa…" value="${escapeHtml(state.searchQuery)}">
        <select id="vocabAllLesson">
          <option value="">Tất cả bài</option>
          ${LESSONS.map(l => `<option value="${l.id}">Bài ${l.id}</option>`).join('')}
        </select>
        <button class="btn btn-primary" id="writeStartBtn">${PENCIL_ICON_SVG} Tập viết</button>
        <button class="btn btn-ghost" id="createWorkbookBtn" disabled title="Chọn một bài để tạo vở tập viết">${BOOK_ICON_SVG} Tạo vở tập viết</button>
      </div>
      <div class="vocab-card-list" id="vocabAllList"></div>
    </div>
  `;
  const search = document.getElementById('vocabAllSearch');
  const lessonSel = document.getElementById('vocabAllLesson');
  const workbookBtn = document.getElementById('createWorkbookBtn');
  function updateWorkbookBtn() {
    workbookBtn.disabled = !lessonSel.value;
  }
  workbookBtn.addEventListener('click', () => {
    if (!lessonSel.value) return;
    openWritingWorkbook(parseInt(lessonSel.value, 10));
  });
  // Viết 10 từ trong danh sách đang lọc: từ chưa viết lần nào trước, rồi tới từ hẹn viết lại sớm nhất.
  const writeBtn = document.getElementById('writeStartBtn');
  let shown = [];
  writeBtn.addEventListener('click', () => {
    const deck = shown.filter(canWrite).sort((a, b) => srsGet(a.key).e - srsGet(b.key).e).slice(0, WRITE_PRACTICE);
    if (deck.length) startWriteRun(deck);
  });
  function renderList() {
    const q = search.value.trim().toLowerCase();
    const lid = lessonSel.value;
    let items = ALL_VOCAB;
    if (lid) items = items.filter(v => String(v.lessonId) === lid);
    if (q) items = items.filter(v =>
      v.hanzi.includes(q) || v.pinyin.toLowerCase().includes(q) || (v.vn || '').toLowerCase().includes(q)
    );
    shown = items;
    writeBtn.disabled = !items.some(canWrite);
    const listEl = document.getElementById('vocabAllList');
    if (!items.length) {
      listEl.innerHTML = `<div class="empty-state">Không tìm thấy từ nào khớp.</div>`;
      return;
    }
    listEl.innerHTML = items.map(v => vocabRowHtml(v, { showLesson: true })).join('');
    attachVocabRowEvents(listEl);
  }
  search.addEventListener('input', () => { state.searchQuery = search.value; renderList(); });
  lessonSel.addEventListener('change', () => { renderList(); updateWorkbookBtn(); });
  renderList();
  updateWorkbookBtn();
  if (state.searchQuery) search.focus();
}

/* ===== Lesson page ===== */
function renderLesson(main, lesson, tab) {
  const idx = LESSONS.findIndex(l => l.id === lesson.id);
  const prev = LESSONS[idx - 1];
  const next = LESSONS[idx + 1];

  main.innerHTML = `
    <div class="main-inner">
      <div class="lesson-head">
        <div class="lesson-title"><span class="tag">Bài ${lesson.id}</span><h2 class="hanzi">${lesson.title_cn}</h2></div>
        <div class="pinyin-line">${lesson.title_pinyin}</div>
        <div class="vn-line">${lesson.title_vn}</div>
        ${lesson.goals && lesson.goals.length ? `
        <details class="goals">
          <summary>Mục tiêu bài học</summary>
          <ul>${lesson.goals.map(g => `<li>${g}</li>`).join('')}</ul>
        </details>` : ''}
      </div>

      <div class="tabs">
        <button class="tab-btn" data-tab="vocab">Từ vựng <span>(${lesson.vocab.length})</span></button>
        <button class="tab-btn" data-tab="grammar">Ngữ pháp <span>(${lesson.grammar.length})</span></button>
        <button class="tab-btn" data-tab="texts">Bài khóa <span>(${lesson.texts.length})</span></button>
        <button class="tab-btn" data-tab="quiz">Quiz</button>
      </div>
      <div id="tabContent"></div>

      <div class="lesson-nav">
        ${prev ? `<a href="#/lesson/${prev.id}/${tab}"><button class="btn btn-ghost">← Bài ${prev.id}</button></a>` : '<span></span>'}
        ${next ? `<a href="#/lesson/${next.id}/${tab}"><button class="btn btn-ghost">Bài ${next.id} →</button></a>` : '<span></span>'}
      </div>
    </div>
  `;

  main.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-tab') === tab);
    btn.addEventListener('click', () => {
      location.hash = `#/lesson/${lesson.id}/${btn.getAttribute('data-tab')}`;
    });
  });

  const tabContent = document.getElementById('tabContent');
  if (tab === 'grammar') renderGrammarTab(tabContent, lesson);
  else if (tab === 'texts') renderTextsTab(tabContent, lesson);
  else if (tab === 'quiz') renderQuizTab(tabContent, lesson);
  else renderVocabTab(tabContent, lesson);
}

function renderVocabTab(el, lesson) {
  el.innerHTML = `
    <div class="vocab-toolbar lesson-vocab-bar">
      <input type="search" id="lessonVocabSearch" placeholder="Lọc từ vựng…" aria-label="Lọc từ vựng trong bài này">
      <button type="button" class="btn btn-primary" id="lessonFlashcard">${CARDS_ICON_SVG} Flashcard</button>
    </div>
    <div class="vocab-card-list" id="lessonVocabList"></div>
  `;
  const search = document.getElementById('lessonVocabSearch');
  const listEl = document.getElementById('lessonVocabList');
  const items = ALL_VOCAB.filter(v => v.lessonId === lesson.id);
  function renderList() {
    const q = search.value.trim().toLowerCase();
    const filtered = q ? items.filter(v => v.hanzi.includes(q) || v.pinyin.toLowerCase().includes(q) || (v.vn || '').toLowerCase().includes(q)) : items;
    listEl.innerHTML = filtered.length ? filtered.map(v => vocabRowHtml(v)).join('') : `<div class="empty-state">Không tìm thấy.</div>`;
    attachVocabRowEvents(listEl);
  }
  search.addEventListener('input', renderList);
  // Cả bài, kể cả khi đang lọc.
  document.getElementById('lessonFlashcard').addEventListener('click', () => {
    if (!items.length) return;
    fcMode = 'hanzi';
    fcScope = 'lesson-' + lesson.id;
    fcDeck = items.slice();
    shuffle(fcDeck);
    fcIndex = 0;
    openFlashcardModal();
  });
  renderList();
}

/* ===== Quiz tab: multiple-choice quiz on this lesson's new words only.
   Mixes two question types at random — "đoán nghĩa" (given Hán tự +
   pinyin, pick the correct Vietnamese meaning) and "đoán từ" (given the
   Vietnamese meaning, pick the correct Hán tự) — with 3 wrong-answer
   options drawn from other words in the same lesson. ===== */
function buildQuizQuestions(lesson) {
  const pool = lesson.vocab.map((v, i) => vocabEntry(v, lesson, i));
  const count = Math.min(10, pool.length);
  const shuffledPool = pool.slice();
  shuffle(shuffledPool);
  const chosen = shuffledPool.slice(0, count);
  return chosen.map(answer => {
    const type = Math.random() < 0.5 ? 'meaning' : 'word';
    const otherWords = pool.filter(p => p.key !== answer.key);
    shuffle(otherWords);
    const distractors = otherWords.slice(0, Math.min(3, pool.length - 1));
    const options = [answer, ...distractors];
    shuffle(options);
    return { type, answer, options };
  });
}

function renderQuizTab(el, lesson) {
  let questions = [];
  let qIndex = 0;
  let score = 0;

  function renderIntro() {
    const n = Math.min(10, lesson.vocab.length);
    el.innerHTML = `
      <div class="quiz-intro">
        <div class="quiz-intro-icon">📝</div>
        <h3>Quiz từ mới · Bài ${lesson.id}</h3>
        <p>${n} câu hỏi trắc nghiệm, xáo trộn ngẫu nhiên trong số ${lesson.vocab.length} từ vựng của bài này.</p>
        <button type="button" class="btn btn-primary" id="quizStartBtn">Bắt đầu quiz</button>
      </div>
    `;
    document.getElementById('quizStartBtn').addEventListener('click', () => {
      questions = buildQuizQuestions(lesson);
      qIndex = 0;
      score = 0;
      renderQuestion();
    });
  }

  function renderQuestion() {
    const q = questions[qIndex];
    const isMeaning = q.type === 'meaning';
    el.innerHTML = `
      <div class="quiz-progress">Câu ${qIndex + 1}/${questions.length} · Điểm: ${score}</div>
      <div class="quiz-question">
        ${isMeaning ? `
          <div class="quiz-prompt-hanzi hanzi">${q.answer.hanzi}</div>
          <div class="quiz-prompt-pinyin">${q.answer.pinyin}</div>
          <button type="button" class="quiz-prompt-speak" data-speak="${encodeURIComponent(q.answer.hanzi)}" title="Phát âm">${SPEAKER_ICON_SVG}</button>
          <div class="quiz-prompt-label">Chọn nghĩa đúng</div>
        ` : `
          <div class="quiz-prompt-vn">${q.answer.vn}</div>
          <div class="quiz-prompt-label">Chọn từ đúng</div>
        `}
      </div>
      <div class="quiz-options">
        ${q.options.map(o => `
          <button type="button" class="quiz-option" data-key="${o.key}">
            ${isMeaning ? o.vn : `<span class="hanzi">${o.hanzi}</span><span class="quiz-option-pinyin">${o.pinyin}</span>`}
          </button>
        `).join('')}
      </div>
      <div class="quiz-feedback" id="quizFeedback"></div>
    `;
    const speakBtn = el.querySelector('.quiz-prompt-speak');
    if (speakBtn) speakBtn.addEventListener('click', () => speak(decodeURIComponent(speakBtn.getAttribute('data-speak'))));

    let answered = false;
    el.querySelectorAll('.quiz-option').forEach(btn => {
      btn.addEventListener('click', () => {
        if (answered) return;
        answered = true;
        const picked = btn.getAttribute('data-key');
        const correct = picked === q.answer.key;
        if (correct) score++;
        srsGrade(q.answer.key, correct);
        el.querySelectorAll('.quiz-option').forEach(b => {
          b.disabled = true;
          const k = b.getAttribute('data-key');
          if (k === q.answer.key) b.classList.add('correct');
          else if (k === picked) b.classList.add('wrong');
        });
        const fb = document.getElementById('quizFeedback');
        fb.innerHTML = correct
          ? `<span class="quiz-fb-ok">✓ Chính xác!</span>`
          : `<span class="quiz-fb-bad">✗ Chưa đúng — đáp án: ${isMeaning ? q.answer.vn : q.answer.hanzi}</span>`;
        const nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'btn btn-primary quiz-next-btn';
        nextBtn.textContent = qIndex + 1 < questions.length ? 'Câu tiếp theo →' : 'Xem kết quả';
        nextBtn.addEventListener('click', () => {
          qIndex++;
          if (qIndex < questions.length) renderQuestion();
          else renderResult();
        });
        fb.appendChild(nextBtn);
      });
    });
  }

  function renderResult() {
    if (window.__hskPlan && /^hsk4/.test(KNOWN_KEY)) window.__hskPlan.log(`q.${lesson.id}`, [score, questions.length, Date.now()].join(',')); // ke-hoach.js
    const pct = Math.round((score / questions.length) * 100);
    const icon = pct >= 80 ? '🎉' : pct >= 50 ? '👍' : '💪';
    el.innerHTML = `
      <div class="quiz-result">
        <div class="quiz-result-icon">${icon}</div>
        <h3>Hoàn thành quiz!</h3>
        <div class="quiz-result-score">${score}/${questions.length} <span>(${pct}%)</span></div>
        <button type="button" class="btn btn-primary" id="quizRetryBtn">Làm lại</button>
      </div>
    `;
    document.getElementById('quizRetryBtn').addEventListener('click', renderIntro);
  }

  renderIntro();
}

const INFO_ICON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="icon-info" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="7.8" r="0.9" fill="currentColor" stroke="none"/><line x1="12" y1="11" x2="12" y2="16.5"/></svg>';
function infoToggleBtnHtml() {
  return `<button class="info-btn" data-info-toggle title="Xem nghĩa / pinyin">${INFO_ICON_SVG}</button>`;
}

function qaSectionHtml(questions) {
  if (!questions || !questions.length) return '';
  return `
    <div class="qa-section">
      <div class="qa-title">Câu hỏi đọc hiểu</div>
      ${questions.map((q, qi) => `
        <div class="qa-item">
          <div class="qa-question">
            <span class="qa-num">${qi + 1}.</span>
            <div class="qa-q-text info-wrap">
              <div class="qa-q-cn hanzi">${q.q_cn} <button class="vspeak vspeak-sm" data-speak="${encodeURIComponent(q.q_cn)}" title="Phát âm">${SPEAKER_ICON_SVG}</button> ${infoToggleBtnHtml()}</div>
              <div class="qa-q-vn info-body hide-content">${q.q_vn}</div>
            </div>
          </div>
          <button class="qa-reveal" data-qa-reveal>Xem đáp án</button>
          <div class="qa-answer hide-content">
            <div class="qa-a-wrap info-wrap">
              <div class="qa-a-cn hanzi">${q.a_cn} ${infoToggleBtnHtml()}</div>
              <div class="qa-a-vn info-body hide-content">${q.a_vn}</div>
            </div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function exampleRowHtml(ex) {
  return `
    <div class="example-row info-wrap">
      <div class="ex-cn hanzi"><span>${ex.cn}</span> <button class="vspeak vspeak-sm" data-speak="${encodeURIComponent(ex.cn)}" title="Phát âm">${SPEAKER_ICON_SVG}</button> ${infoToggleBtnHtml()}</div>
      <div class="ex-info info-body hide-content">
        ${ex.pinyin ? `<div class="ex-pinyin">${ex.pinyin}</div>` : ''}
        ${ex.vn ? `<div class="ex-vn">${ex.vn}</div>` : ''}
      </div>
    </div>
  `;
}

function grammarCardHtml(g, footer = '') {
  const explain = grammarExplainHtml(g.explanation_vn), seen = new Set(); // vài câu ví dụ trong data bị lặp
  const examples = (g.examples || []).filter(e => !seen.has(e.cn) && seen.add(e.cn));
  return `
    <div class="grammar-card">
      <h3 class="hanzi">${g.title}</h3>
      ${explain.top}
      ${examples.length ? `<h4 class="gv-h">Ví dụ</h4>${examples.map(exampleRowHtml).join('')}` : ''}
      ${explain.more}
      ${footer}
    </div>`;
}

function renderGrammarTab(el, lesson) {
  if (!lesson.grammar.length) { el.innerHTML = `<div class="empty-state">Chưa có dữ liệu ngữ pháp.</div>`; return; }
  el.innerHTML = grammarQuizStartHtml(lesson) + lesson.grammar.map(g => grammarCardHtml(g, aiExerciseHtml('Luyện tập: đặt 1 câu áp dụng ngữ pháp này', 'Nhập câu Hán tự của bạn…'))).join('');
  attachVocabRowEvents(el);
  attachAiExerciseEvents(el, lesson.grammar, buildGrammarAiPrompt);
  document.getElementById('gqStart').addEventListener('click', () => lessonGrammarQuiz(el, lesson));
}

function buildGrammarAiPrompt(g, answer) {
  const examplesText = (g.examples || []).map(ex => `- ${ex.cn}${ex.vn ? ` (${ex.vn})` : ''}`).join('\n');
  return `Bạn là giáo viên tiếng Trung chấm bài cho người Việt học HSK.
Điểm ngữ pháp đang luyện: "${g.title}".
Giải thích ngữ pháp: ${g.explanation_vn}
Câu ví dụ mẫu:
${examplesText || '(không có)'}

Học viên đặt câu sau để áp dụng đúng ngữ pháp trên:
"${answer}"

Hãy đánh giá câu này có dùng ĐÚNG cấu trúc ngữ pháp "${g.title}" không (ngữ pháp sai, thiếu, thừa thành phần, hoặc dùng cấu trúc khác thì tính là sai dù câu vẫn có thể đúng nghĩa). Chỉ trả lời bằng đúng 1 object JSON, không kèm chữ nào khác, không bọc trong markdown, theo đúng format:
{"verdict":"correct|partial|incorrect","feedback":"nhận xét ngắn gọn bằng tiếng Việt, nêu rõ lỗi sai nếu có","correction":"nếu sai hoặc gần đúng thì viết lại 1 câu đúng tương tự, nếu đã đúng để chuỗi rỗng"}`;
}

function audioSrc(filename) {
  if (!filename) return '';
  return APP_CONFIG.audioDir + encodeURIComponent(filename);
}

/* ===== Speaker avatars ===== */
const AVATAR_DIR = '../assets/avatars/';
// Chinese name -> avatar file stem (in Avatar/, exported to assets/avatars/)
const CHAR_AVATAR = {
  '王一雪': 'WangYixue', '白家月': 'BaiJiayue', '安妮': 'Annie', '王一飞': 'WangYifei',
  '李文': 'LiWen', '陈天中': 'ChenTianzhong', '杨同乐': 'YangTongle', '刘明': 'LiuMing',
  '刘小雪': 'LiuXiaoxue', '刘小明': 'LiuXiaoming', '小语': 'Xiaoyu'
};
const NAME_PINYIN = {
  '王一雪': 'Wáng Yīxuě', '白家月': 'Bái Jiāyuè', '安妮': 'Annie', '王一飞': 'Wáng Yīfēi',
  '李文': 'Lǐ Wén', '陈天中': 'Chén Tiānzhōng', '杨同乐': 'Yáng Tónglè', '刘明': 'Liú Míng',
  '刘小雪': 'Liú Xiǎoxuě', '刘小明': 'Liú Xiǎomíng', '小语': 'Xiǎoyǔ'
};
// Vietnamese/English-only speaker strings (no Chinese chars) -> Chinese key above
const NAME_ALIAS = {
  'Bạch Gia Nguyệt': '白家月', 'Trần Thiên Trung': '陈天中', 'Lý Văn': '李文',
  'Vương Nhất Phi': '王一飞', 'Vương Nhất Tuyết': '王一雪', 'Lưu Minh': '刘明',
  'Dương Đồng Lạc': '杨同乐', 'Dương Đồng Nhạc': '杨同乐', 'Annie': '安妮',
  'Lưu Tiểu Tuyết': '刘小雪', 'Lưu Tiểu Minh': '刘小明'
};
function fallbackColor(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  return `hsl(${hash % 360}, 50%, 52%)`;
}
function resolveSpeakers(raw) {
  if (!raw) return [];
  const zhMatches = raw.match(/[一-龥]+/g);
  const tokens = (zhMatches && zhMatches.length) ? zhMatches
    : raw.split(/\/|、|，|,/).map(s => s.trim()).filter(Boolean);
  return tokens.map(tok => {
    const zhKey = CHAR_AVATAR[tok] ? tok : NAME_ALIAS[tok];
    if (zhKey && CHAR_AVATAR[zhKey]) {
      return { label: zhKey, pinyin: NAME_PINYIN[zhKey] || '', avatar: AVATAR_DIR + CHAR_AVATAR[zhKey] + '.png' + GAME_ASSET_VERSION };
    }
    return { label: tok, pinyin: '', avatar: null, initial: tok.charAt(0), color: fallbackColor(tok) };
  });
}
function avatarChipHtml(s) {
  const pinyinLine = s.pinyin ? `<div class="avatar-pinyin">${s.pinyin}</div>` : '';
  const face = s.avatar
    ? `<img class="avatar-img" src="${s.avatar}" alt="${s.label}">`
    : `<div class="avatar-fallback" style="background:${s.color}">${s.initial}</div>`;
  return `<div class="avatar-chip">${face}${pinyinLine}<div class="avatar-label">${s.label}</div></div>`;
}

function textImageSrc(lesson, ti) {
  return `../assets/texts/${levelDir()}/${lesson.id}-${ti + 1}.jpg${GAME_ASSET_VERSION}`;
}

function escapeRegExp(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

function buildVocabHighlighter(lesson) {
  const words = [...new Set(lesson.vocab.map(v => v.hanzi).filter(Boolean))].sort((a, b) => b.length - a.length);
  if (!words.length) return cn => cn;
  const pattern = new RegExp(words.map(escapeRegExp).join('|'), 'g');
  return cn => cn.replace(pattern, m => `<span class="new-word" data-hanzi="${encodeURIComponent(m)}">${m}</span>`);
}

/* Word-by-word pinyin ruby for passage ("letter/diary") texts, like the printed textbook:
   the pinyin string is split on whitespace into word tokens (as authored), each token's
   syllable count is inferred from its vowel-letter runs (y/w act as consonants, so every
   Mandarin syllable boundary shows up as a new run), and that many hanzi characters are
   paired with it as one <ruby> group so pinyin wrapping always stays aligned to its word. */
const PINYIN_VOWEL_RUN_RE = new RegExp('[' +
  'aeiouvAEIOUV' +
  'āáǎàĀÁǍÀ' + 'ēéěèĒÉĚÈ' + 'īíǐìĪÍǏÌ' + 'ōóǒòŌÓǑÒ' + 'ūúǔùŭŬŪÚǓÙ' + 'ǖǘǚǜǕǗǙǛ' + 'üÜ' +
  ']+', 'g');
const CJK_RE = /[一-鿿㐀-䶿0-9]/;
const PASSAGE_PUNCT_RE = /[，！？。、：；（）“”…—,.!?;:()'"]/;

function countPinyinSyllables(core) {
  const matches = core.match(PINYIN_VOWEL_RUN_RE);
  let syll = matches ? matches.length : 0;
  // Erhua (儿) fuses onto the previous syllable with no vowel of its own
  // (e.g. "diǎnr" = 点 + 儿, "miàntiáor" = 面 + 条 + 儿), adding a hanzi
  // character the vowel-run count alone can't see — except the small set
  // of syllables where trailing "r" IS the whole final (二/儿/而/耳 itself).
  const stripped = core.replace(/[^A-Za-zÀ-ɏ]/g, '').toLowerCase();
  const isBareErWord = /^[eéèěē]r$/.test(stripped);
  const hasApostropheBeforeEr = /['’][eéèěē]r$/i.test(core);
  if (stripped.endsWith('r') && !isBareErWord && !hasApostropheBeforeEr) syll += 1;
  return syll;
}

function buildPassageRuby(cn, pinyinLine, highlightCn) {
  const tokens = (pinyinLine || '').trim().split(/\s+/).filter(Boolean);
  let ci = 0;
  const out = [];
  tokens.forEach(tok => {
    // Punctuation-only tokens (a lone "—" authored with spaces around it, stray
    // quote marks, etc.) have no syllable of their own — skip without consuming
    // any hanzi; the leading-punctuation sweep below will carry them to output.
    const m = tok.match(/[A-Za-zÀ-ɏ'-]+/);
    if (!m) return;
    const core = m[0];
    const syll = Math.max(1, countPinyinSyllables(core));
    let leading = '';
    while (ci < cn.length && PASSAGE_PUNCT_RE.test(cn[ci])) { leading += cn[ci]; ci++; }
    let group = '';
    let got = 0;
    while (got < syll && ci < cn.length) {
      const ch = cn[ci++];
      group += ch;
      if (CJK_RE.test(ch)) got++;
    }
    let trailing = '';
    while (ci < cn.length && PASSAGE_PUNCT_RE.test(cn[ci])) { trailing += cn[ci]; ci++; }
    if (group) out.push(`${leading}<ruby>${highlightCn(group)}<rt>${core}</rt></ruby>${trailing}`);
    else out.push(leading);
  });
  if (ci < cn.length) out.push(highlightCn(cn.slice(ci)));
  return out.join('');
}

/* ===== Chép chính tả (dictation) =====
   Mỗi file audio bài khóa (t.audio_dialogue) có 1 file .csv cùng tên
   trong thư mục con Timestamp/ (vd "1-1.mp3" -> "Timestamp/1-1.csv"),
   liệt kê mốc thời gian bắt đầu/kết thúc của từng câu khớp theo thứ tự
   với t.lines. Cho phép nghe lại đúng 1 câu rồi gõ lại, so khớp từng
   ký tự để chấm đúng/sai. */
const timestampCache = new Map();

function parseDictationCsvLine(line) {
  const result = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (inQuotes) {
      if (c === '"') {
        if (line[i + 1] === '"') { cur += '"'; i++; } else { inQuotes = false; }
      } else cur += c;
    } else if (c === '"') { inQuotes = true; }
    else if (c === ',') { result.push(cur); cur = ''; }
    else cur += c;
  }
  result.push(cur);
  return result;
}

function parseDictationCsv(raw) {
  const text = raw.replace(/^\uFEFF/, '');
  const lines = text.split(/\r?\n/).filter(l => l.trim().length);
  return lines.slice(1).map(line => {
    const cols = parseDictationCsvLine(line);
    return { start: parseFloat(cols[1]), end: parseFloat(cols[2]), text: (cols[3] || '').trim() };
  });
}

function fetchDictationTimestamps(audioFilename) {
  const csvName = audioFilename.replace(/\.mp3$/i, '.csv');
  const url = APP_CONFIG.audioDir + 'Timestamp/' + encodeURIComponent(csvName);
  if (timestampCache.has(url)) return timestampCache.get(url);
  const promise = fetch(url).then(res => {
    if (!res.ok) throw new Error('missing timestamp file');
    return res.text();
  }).then(parseDictationCsv);
  timestampCache.set(url, promise);
  return promise;
}

/* So khớp từng ký tự (thuật toán LCS) giữa câu gõ và câu đúng, để báo
   đúng/thừa/thiếu đúng vị trí thay vì lệch hết khi gõ thừa/thiếu 1 chữ
   ở giữa câu. */
function diffDictationChars(a, b) {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  let i = m, j = n;
  const ops = [];
  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) { ops.push({ type: 'match', ch: a[i - 1] }); i--; j--; }
    else if (dp[i - 1][j] >= dp[i][j - 1]) { ops.push({ type: 'extra', ch: a[i - 1] }); i--; }
    else { ops.push({ type: 'missing', ch: b[j - 1] }); j--; }
  }
  while (i > 0) { ops.push({ type: 'extra', ch: a[--i] }); }
  while (j > 0) { ops.push({ type: 'missing', ch: b[--j] }); }
  ops.reverse();
  return ops;
}

function renderDictationCheck(input, answer) {
  const a = input.replace(/\s+/g, '');
  const b = answer.replace(/\s+/g, '');
  const ops = diffDictationChars(a, b);
  const allCorrect = ops.every(o => o.type === 'match');
  const html = ops.map(o => {
    const cls = o.type === 'match' ? 'dict-correct' : o.type === 'extra' ? 'dict-extra' : 'dict-missing';
    return `<span class="${cls}">${escapeHtml(o.ch)}</span>`;
  }).join('');
  return { allCorrect, html, ops };
}

/* Bỏ dấu câu/khoảng trắng để so khớp nội dung giữa dòng thoại và dòng
   CSV, bất kể dấu câu khác kiểu (， vs , ， 「」 vs ngoặc thường...). */
function normalizeForMatch(s) {
  return (s || '').replace(/[，。？！：；、“”‘’（）()\[\]【】\s,.?!:;'"-]/g, '');
}

/* Độ dài LCS (không cần truy vết, chỉ cần độ dài) - dùng để đo "mức độ
   giống nhau" giữa 2 chuỗi, dùng O(n) bộ nhớ vì gọi lặp lại nhiều lần
   khi căn chỉnh toàn bộ các câu của 1 bài khóa. */
function lcsLength(a, b) {
  const n = b.length;
  let prev = new Array(n + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    const cur = new Array(n + 1).fill(0);
    for (let j = 1; j <= n; j++) {
      cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    }
    prev = cur;
  }
  return prev[n];
}

/* Căn các dòng thoại (t.lines) với các mốc thời gian trong file CSV theo
   NỘI DUNG (không theo vị trí/index), vì 2 thứ này không luôn khớp 1-1:
   - Có dòng không lời thoại (lời dẫn chuyện trong ngoặc) -> không có
     mốc thời gian tương ứng, cần bỏ qua mà không làm lệch các dòng sau.
   - 1 dòng thoại dài đôi khi bị CSV tách thành nhiều dòng nhỏ hơn (theo
     dấu câu) -> cần gộp nhiều dòng CSV liên tiếp lại cho 1 dòng thoại.
   - File CSV transcribe tự động nên thỉnh thoảng sai khác 1-2 chữ đồng
     âm so với text gốc (vd "然后在" <-> "然后再", tên riêng bị nghe nhầm
     chữ khác) -> so khớp tuyệt đối từng ký tự sẽ trượt, nên dùng độ
     tương đồng LCS + độ dài gần bằng nhau để vẫn nhận ra đúng câu. */
function alignLinesToTimestamps(lines, timestamps) {
  let ti = 0;
  return lines.map(line => {
    const target = normalizeForMatch(line.cn);
    if (!target) return null;
    let acc = '';
    let segStart = null, segEnd = null;
    let consumed = 0;
    let j = ti;
    while (j < timestamps.length && acc.length < target.length + 6) {
      const segNorm = normalizeForMatch(timestamps[j].text);
      if (!segNorm) { j++; continue; }
      const trial = acc + segNorm;
      const simTrial = lcsLength(trial, target) / target.length;
      const simBefore = acc ? lcsLength(acc, target) / target.length : 0;
      if (acc.length > 0 && simTrial <= simBefore) break; // dòng CSV tiếp theo không còn thuộc câu này nữa
      if (segStart === null) segStart = timestamps[j].start;
      segEnd = timestamps[j].end;
      acc = trial;
      j++;
      consumed++;
      if (acc.length >= target.length) break;
    }
    const finalSim = acc ? lcsLength(acc, target) / target.length : 0;
    const lengthRatio = acc.length ? Math.min(acc.length, target.length) / Math.max(acc.length, target.length) : 0;
    const accept = consumed > 0 && (finalSim >= 0.6 || (lengthRatio >= 0.75 && finalSim >= 0.3));
    if (!accept) return null;
    ti = j;
    return { start: segStart, end: segEnd };
  });
}

/* Dữ liệu bài học đôi khi gộp cả 1 đoạn văn dài thành 1 "line" duy nhất,
   dù file CSV timestamp có chia sẵn theo từng câu (nhiều mốc thời gian).
   Với bài dạng đoạn văn, tự tách câu theo dấu câu kết thúc trước khi căn
   với CSV, để mỗi câu có 1 ô chép chính tả riêng thay vì gộp cả đoạn vào
   1 ô duy nhất. */
function splitIntoSentences(text) {
  const parts = text.split(/([。！？!?]+[”’"'）)]*)/);
  const sentences = [];
  for (let i = 0; i < parts.length; i += 2) {
    const s = ((parts[i] || '') + (parts[i + 1] || '')).trim();
    if (s) sentences.push(s);
  }
  return sentences;
}

function buildDictationBodyHtml(t, timestamps) {
  let lines = t.lines;
  if (t.type === 'passage') {
    lines = [];
    t.lines.forEach(l => splitIntoSentences(l.cn).forEach(s => lines.push({ cn: s, speaker: null })));
  }
  const aligned = alignLinesToTimestamps(lines, timestamps);
  const rows = lines.map((l, li) => {
    const seg = aligned[li];
    if (!seg) return '';
    const avatars = l.speaker ? `<div class="dlg-avatars">${resolveSpeakers(l.speaker).map(avatarChipHtml).join('')}</div>` : '';
    return `
      <div class="dictation-line" data-start="${seg.start}" data-end="${seg.end}" data-answer="${encodeURIComponent(l.cn)}">
        <div class="dictation-head">
          ${avatars}
          <button type="button" class="icon-btn dictation-play" title="Nghe câu này">${SPEAKER_ICON_SVG}</button>
        </div>
        <div class="dictation-input-row">
          <input type="text" class="dictation-input" placeholder="Gõ lại câu bạn nghe được…">
          <button type="button" class="btn btn-ghost dictation-check">Kiểm tra</button>
        </div>
        <div class="dictation-result"></div>
      </div>`;
  }).join('');
  return rows || '<div class="empty-state">Không có dữ liệu chép chính tả cho bài khóa này.</div>';
}

/* 1 <audio> dùng chung cho mọi câu trong thẻ bài khóa này - mỗi lần bấm
   nghe 1 câu khác phải gỡ listener timeupdate của câu trước, không thì
   nó vẫn áp mốc dừng cũ cho lần phát mới. */
function wireDictationEvents(container, audioEl, onCheck) {
  if (!audioEl) return;
  function playSegment(start, end) {
    if (audioEl._dictationOnTime) {
      audioEl.removeEventListener('timeupdate', audioEl._dictationOnTime);
      audioEl._dictationOnTime = null;
    }
    function onTime() {
      if (audioEl.currentTime >= end) {
        audioEl.pause();
        audioEl.removeEventListener('timeupdate', onTime);
        audioEl._dictationOnTime = null;
      }
    }
    audioEl._dictationOnTime = onTime;
    audioEl.currentTime = start;
    audioEl.addEventListener('timeupdate', onTime);
    audioEl.play();
  }
  container.querySelectorAll('.dictation-line').forEach(line => {
    const start = parseFloat(line.getAttribute('data-start'));
    const end = parseFloat(line.getAttribute('data-end'));
    const answer = decodeURIComponent(line.getAttribute('data-answer'));
    const input = line.querySelector('.dictation-input');
    const result = line.querySelector('.dictation-result');

    line.querySelector('.dictation-play').addEventListener('click', () => playSegment(start, end));

    function check() {
      const val = input.value.trim();
      if (!val) { input.focus(); return; }
      const { allCorrect, html, ops } = renderDictationCheck(val, answer);
      if (!line.dataset.checked) { line.dataset.checked = '1'; srsDictation(ops); } // sửa rồi kiểm tra lại thì không tính
      if (onCheck) onCheck(line);
      result.innerHTML = `<div class="dictation-diff ${allCorrect ? 'dict-all-correct' : ''}">${html}</div>`;
    }
    line.querySelector('.dictation-check').addEventListener('click', check);
    input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); check(); } });
  });
}

/* ===== Hội thoại 3D (scene3d/) — nút phát thêm dưới tranh trong sách ===== */
// Mọi bài hội thoại có băng nghe đều có cảnh 3D.
const scene3dId = (lesson, ti) => {
  const t = lesson.texts[ti];
  return t.type === 'dialogue' && t.audio_dialogue ? `${levelDir()}/${lesson.id}/${ti}` : '';
};
const S3_PLAY_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l10.6-6.8a.8.8 0 0 0 0-1.4L9.2 4.5a.8.8 0 0 0-1.2.7Z"/></svg>';

let closeScene3d = null; // mỗi lúc chỉ dựng một cảnh cho nhẹ máy
function mountScene3d(card, lesson, t, ti) {
  const box = card.querySelector('.text-illustration'), book = box.querySelector('img');
  const id = scene3dId(lesson, ti), audio = card.querySelector('.audio-block audio');
  const rows = [...card.querySelectorAll('.dlg-line')];
  const side = document.createElement('div');
  side.className = 'text-side'; box.before(side); side.append(box);
  side.insertAdjacentHTML('beforeend', '<button type="button" class="s3-toggle"></button>');
  const btn = side.querySelector('.s3-toggle');
  // Vài bài không có tranh trong sách: thay bằng ảnh chụp cảnh hội thoại.
  let noBook = false;
  const lostBook = () => {
    if (noBook) { book.hidden = true; return; }
    noBook = true; label(); book.src = `../assets/people/posters/${id.replace(/\//g, '-')}.webp${GAME_ASSET_VERSION}`;
  };
  const label = () => { btn.innerHTML = box.classList.contains('is-3d') ? (noBook ? 'Đóng hội thoại 3D' : 'Xem tranh trong sách') : `${S3_PLAY_ICON} Xem hội thoại 3D`; };
  label();
  book.addEventListener('error', lostBook);
  if (book.complete && !book.naturalWidth) lostBook();
  let close = null;
  btn.addEventListener('click', async () => {
    if (btn.disabled) return;
    if (close) { close(); return; }
    const undo = [];
    btn.disabled = true; btn.textContent = 'Đang dựng cảnh…';
    try {
      const mod = await import(`./scene3d/stage.js${GAME_ASSET_VERSION}`);
      const marks = alignLinesToTimestamps(t.lines, await fetchDictationTimestamps(t.audio_dialogue));
      if (!box.isConnected) return; // đã rời trang trong lúc chờ tải
      const lines = t.lines.map((l, i) => ({ cn: l.cn, names: resolveSpeakers(l.speaker).map(s => s.label), ...(marks[i] || {}) }));
      if (closeScene3d) closeScene3d();
      box.classList.add('is-3d');
      const stage = await mod.createStage(box, {
        id, lines, audio, audioUrl: audio.src, pinyinUrl: `../pronounce/pinyin.json${GAME_ASSET_VERSION}`,
        onLine: (i) => rows.forEach((r, k) => r.classList.toggle('speaking', k === i)),
      });
      if (!box.isConnected) { stage.destroy(); return; }
      if (closeScene3d) closeScene3d();
      close = closeScene3d = () => {
        close = closeScene3d = null; audio.pause(); stage.destroy(); undo.forEach(f => f());
        rows.forEach(r => r.classList.remove('speaking'));
        box.classList.remove('is-3d'); label();
      };
      // Bấm ảnh nhân vật cạnh lời thoại để nghe lại từ câu đó.
      rows.forEach((r, i) => {
        if (lines[i].start === undefined) return;
        const a = r.querySelector('.dlg-avatars');
        a.classList.add('jump'); a.title = 'Nghe từ câu này';
        const jump = () => { audio.currentTime = Math.max(0, lines[i].start - 0.05); audio.play(); };
        a.addEventListener('click', jump);
        undo.push(() => { a.classList.remove('jump'); a.removeAttribute('title'); a.removeEventListener('click', jump); });
      });
      label(); btn.disabled = false;
      audio.play().catch(() => {});
    } catch (e) {
      console.warn(e);
      box.classList.remove('is-3d'); btn.textContent = 'Máy này chưa hiện được cảnh 3D';
    }
  });
}

function renderTextsTab(el, lesson) {
  if (!lesson.texts.length) { el.innerHTML = `<div class="empty-state">Chưa có dữ liệu bài khóa.</div>`; return; }
  const highlightCn = buildVocabHighlighter(lesson);
  el.innerHTML = lesson.texts.map((t, ti) => {
    const isPassage = t.type === 'passage';
    return `
    <div class="text-card" data-text-idx="${ti}">
      <div class="text-label">${t.label} ${isPassage ? '· Đoạn văn' : '· Hội thoại'}
      </div>
      <div class="audio-row">
        ${t.audio_dialogue ? `
          <div class="audio-block">
            <audio controls preload="none" data-label="Nghe bài khóa" src="${audioSrc(t.audio_dialogue)}"></audio>
          </div>` : ''}
        ${t.audio_vocab ? `
          <div class="audio-block">
            <audio controls preload="none" data-label="Nghe từ mới" src="${audioSrc(t.audio_vocab)}"></audio>
          </div>` : ''}
      </div>
      <div class="text-scene">
        <div class="text-main">
          <div class="toggle-row">
            <button class="toggle-chip" data-toggle="pinyin">Pinyin</button>
            <button class="toggle-chip" data-toggle="vn">Bản dịch</button>
            ${t.audio_dialogue ? '<button class="toggle-chip" data-toggle="dictation">Chép chính tả</button>' : ''}
            <span class="toggle-note">Chọn các từ mới để xem nghĩa</span>
          </div>
          <div class="text-body">
            ${isPassage ? `
              <div class="diary-card">
                ${t.lines.map(l => `
                  <div class="passage-line">
                    <div class="passage-cn hanzi toggle-ruby-pinyin ruby-hide">${buildPassageRuby(l.cn, l.pinyin, highlightCn)}</div>
                  </div>
                `).join('')}
                ${t.translation_vn ? `<div class="passage-vn toggle-part-vn hide-content" style="white-space:pre-line;">${t.translation_vn}</div>` : ''}
              </div>
            ` : `
              ${t.lines.map(l => `
                <div class="dlg-line">
                  <div class="dlg-avatars">${resolveSpeakers(l.speaker).map(avatarChipHtml).join('')}</div>
                  <div class="dlg-bubble">
                    <div class="dlg-pinyin toggle-part-pinyin hide-content">${l.pinyin}</div>
                    <div class="dlg-cn hanzi">${highlightCn(l.cn)}</div>
                  </div>
                </div>
              `).join('')}
              ${t.translation_vn ? `<div class="dlg-vn toggle-part-vn hide-content" style="white-space:pre-line;">${t.translation_vn}</div>` : ''}
            `}
          </div>
          ${t.audio_dialogue ? `<div class="dictation-body toggle-part-dictation hide-content" id="dictationBody-${ti}"><div class="empty-state">Đang tải…</div></div>` : ''}
          ${qaSectionHtml(t.questions)}
        </div>
        <div class="text-illustration">
          <img src="${textImageSrc(lesson, ti)}" alt="${t.label}" ${scene3dId(lesson, ti) ? '' : 'loading="lazy" onerror="this.parentElement.remove()"'}>
        </div>
      </div>
    </div>
  `;
  }).join('');
  setupAudio(el);

  el.querySelectorAll('.toggle-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      chip.classList.toggle('on');
      const card = chip.closest('.text-card');
      const kind = chip.getAttribute('data-toggle');
      const on = chip.classList.contains('on');
      card.querySelectorAll(`.toggle-part-${kind}`).forEach(p => p.classList.toggle('hide-content', !on));
      card.querySelectorAll(`.toggle-ruby-${kind}`).forEach(p => p.classList.toggle('ruby-hide', !on));
    });
  });
  lesson.texts.forEach((t, ti) => {
    if (!t.audio_dialogue) return;
    const card = el.querySelector(`.text-card[data-text-idx="${ti}"]`);
    if (scene3dId(lesson, ti)) mountScene3d(card, lesson, t, ti);
    const dictBody = card.querySelector('.dictation-body');
    const chip = card.querySelector('[data-toggle="dictation"]');
    let loaded = false;
    chip.addEventListener('click', () => {
      const on = chip.classList.contains('on');
      card.querySelector('.text-body').classList.toggle('hide-content', on);
      if (on && !loaded) {
        loaded = true;
        fetchDictationTimestamps(t.audio_dialogue).then(timestamps => {
          dictBody.innerHTML = buildDictationBodyHtml(t, timestamps);
          wireDictationEvents(dictBody, card.querySelector('.audio-block audio'));
        }).catch(() => {
          dictBody.innerHTML = `<div class="empty-state">Không tải được dữ liệu chép chính tả cho câu này.</div>`;
        });
      }
    });
  });
  el.querySelectorAll('[data-qa-reveal]').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.qa-item');
      const answer = item.querySelector('.qa-answer');
      const isHidden = answer.classList.toggle('hide-content');
      btn.textContent = isHidden ? 'Xem đáp án' : 'Ẩn đáp án';
    });
  });
  el.querySelectorAll('.new-word').forEach(span => {
    span.addEventListener('click', () => {
      const hanzi = decodeURIComponent(span.getAttribute('data-hanzi'));
      const v = lesson.vocab.find(x => x.hanzi === hanzi);
      if (v) openWordModal(v);
    });
  });
  attachVocabRowEvents(el);
}

function escapeHtml(s) {
  return (s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ===== AI sentence-grading exercises (OpenRouter free tier) =====
   Used by the Grammar tab ("đặt câu áp dụng ngữ pháp") and the vocab
   translate/sentence exercises. Dùng OpenRouter (openrouter.ai) thay vì
   gọi thẳng Gemini, vì quota free trực tiếp của Google cho model mới
   nhất quá thấp (20 request/ngày) - OpenRouter cho quota free rộng hơn
   hẳn. Ban đầu thử model Gemma (do Google tự host qua OpenRouter) nhưng
   bị 429 "Provider returned error" liên tục do vẫn chung quota free của
   Google với cả cộng đồng OpenRouter - đổi sang model do NVIDIA tự host
   (AI_MODEL bên dưới, latency ~0.6s, uptime ~99.96%, đo thực tế) để tránh
   đụng lại đúng vấn đề quota Google ban đầu.
   APP_CONFIG.openRouterApiKey trống theo mặc định; markup/wiring vẫn
   render bình thường, chỉ gọi API fail rõ ràng bằng tiếng Việt nếu chưa
   có key, thay vì im lặng không làm gì. */
const AI_MODEL = 'nvidia/nemotron-3.5-lightning:free';
function isRetryableAiStatus(status) { return status === 503 || status === 429; }
function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }

/* Gọi OpenRouter (API tương thích OpenAI) dạng streaming (SSE) cho mọi
   tác vụ (chấm câu lẫn chat) - chữ hiện dần ra thay vì đợi xong mới hiện
   1 lần, đỡ cảm giác "treo" khi free tier đang chậm. Tự động thử lại tối
   đa 3 lần nếu gặp lỗi tạm thời (503 quá tải / 429 rate limit - thường
   chỉ thoáng qua vài giây), không thử lại với lỗi khác vì thử lại cũng
   không ích gì. onChunk(text) gọi mỗi khi nhận thêm 1 đoạn text mới; trả
   về toàn bộ text sau khi stream kết thúc. */
async function streamAi(messages, extraBody, onChunk) {
  const key = APP_CONFIG.openRouterApiKey;
  if (!key) throw new Error('Chưa cấu hình API key AI cho trang này.');
  const url = 'https://openrouter.ai/api/v1/chat/completions';
  const payload = JSON.stringify({ model: AI_MODEL, messages, stream: true, ...extraBody });
  const MAX_ATTEMPTS = 3;
  let res;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
      body: payload
    });
    if (res.ok) break;
    let detail = '';
    try {
      const errBody = await res.json();
      detail = (errBody.error && errBody.error.message) || '';
    } catch (e) { /* response body wasn't JSON, ignore */ }
    const err = new Error(`Lỗi gọi AI (HTTP ${res.status})${detail ? ': ' + detail : ''}`);
    if (!isRetryableAiStatus(res.status) || attempt === MAX_ATTEMPTS) throw err;
    await sleep(attempt * 1200);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  let fullText = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop(); // dòng cuối có thể chưa đọc hết, giữ lại chờ chunk sau
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data:')) continue;
      const jsonStr = trimmed.slice(5).trim();
      if (!jsonStr || jsonStr === '[DONE]') continue;
      try {
        const obj = JSON.parse(jsonStr);
        const chunkText = (obj.choices && obj.choices[0] && obj.choices[0].delta && obj.choices[0].delta.content) || '';
        if (chunkText) { fullText += chunkText; onChunk(chunkText); }
      } catch (e) { /* dòng JSON chưa trọn vẹn hoặc không hợp lệ, bỏ qua */ }
    }
  }
  return fullText;
}

/* onChunk (tuỳ chọn) nhận text thô ngay khi đang stream, để hiện dần ra
   trước khi parse thành verdict lúc nhận xong toàn bộ. */
async function callGeminiJudge(promptText, onChunk) {
  const text = await streamAi(
    [{ role: 'user', content: promptText }],
    { temperature: 0.2, max_tokens: 400, reasoning: { max_tokens: 60 }, response_format: { type: 'json_object' } },
    onChunk || (() => {})
  );
  return parseAiVerdict(text);
}

function parseAiVerdict(text) {
  const match = text.match(/\{[\s\S]*\}/);
  if (match) {
    try {
      const obj = JSON.parse(match[0]);
      if (obj && obj.verdict) return obj;
    } catch (e) { /* fall through to raw-text fallback below */ }
  }
  return { verdict: 'unknown', feedback: text.trim() || 'AI không trả về kết quả hợp lệ, thử lại sau.' };
}

const AI_VERDICT_META = {
  correct: { icon: CHECK_ICON_SVG, label: 'Đúng', cls: 'ai-correct' },
  partial: { icon: '', label: 'Gần đúng', cls: 'ai-partial' },
  incorrect: { icon: CROSS_ICON_SVG, label: 'Chưa đúng', cls: 'ai-incorrect' },
  unknown: { icon: '', label: '', cls: 'ai-unknown' }
};

function renderAiVerdictHtml(v) {
  const m = AI_VERDICT_META[v.verdict] || AI_VERDICT_META.unknown;
  return `
    <div class="ai-verdict ${m.cls}">
      <div class="ai-verdict-head">${m.icon}${m.icon ? ' ' : ''}${m.label}</div>
      ${v.feedback ? `<div class="ai-verdict-feedback">${escapeHtml(v.feedback)}</div>` : ''}
      ${v.correction ? `<div class="ai-verdict-correction"><strong>Gợi ý câu đúng:</strong> ${escapeHtml(v.correction)}</div>` : ''}
    </div>`;
}

function aiExerciseHtml(label, placeholder) {
  return `
    <div class="ai-exercise">
      <div class="ai-exercise-label">${label}</div>
      <textarea class="ai-exercise-input" placeholder="${escapeHtml(placeholder)}" rows="2"></textarea>
      <div class="ai-exercise-actions">
        <button type="button" class="btn btn-ghost ai-exercise-submit">Chấm bằng AI</button>
      </div>
      <div class="ai-exercise-result"></div>
    </div>`;
}

/* Wires every .ai-exercise inside el, in DOM order, against the aligned
   `items` array (same order they were rendered in) — buildPrompt(item,
   answer) returns the prompt string sent to Gemini for that one exercise. */
function attachAiExerciseEvents(el, items, buildPrompt) {
  el.querySelectorAll('.ai-exercise').forEach((node, i) => {
    const item = items[i];
    const btn = node.querySelector('.ai-exercise-submit');
    const input = node.querySelector('.ai-exercise-input');
    const result = node.querySelector('.ai-exercise-result');
    btn.addEventListener('click', async () => {
      const answer = input.value.trim();
      if (!answer) { input.focus(); return; }
      const originalLabel = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Đang chấm…';
      result.innerHTML = '';
      result.classList.add('ai-exercise-streaming');
      let partial = '';
      try {
        const verdict = await callGeminiJudge(buildPrompt(item, answer), chunk => {
          partial += chunk;
          result.textContent = partial;
        });
        result.classList.remove('ai-exercise-streaming');
        result.innerHTML = renderAiVerdictHtml(verdict);
      } catch (err) {
        result.classList.remove('ai-exercise-streaming');
        result.innerHTML = `<div class="ai-exercise-error">${escapeHtml(err.message || 'Không chấm được, thử lại sau.')}</div>`;
      } finally {
        btn.disabled = false;
        btn.textContent = originalLabel;
      }
    });
  });
}

/* ===== AI chat widget (floating button, opposite corner from Góp ý) =====
   Simple multi-turn Q&A scoped to Chinese/HSK study topics via a system
   instruction; history lives in memory only (cleared on reload), no
   Firestore persistence needed for this. */
const AI_CHAT_SYSTEM_PROMPT = `Bạn là trợ lý học tiếng Trung Quốc (HSK) cho người Việt, trong 1 trang web ôn luyện HSK1-4.
Chỉ trả lời các câu hỏi liên quan tới: từ vựng, ngữ pháp, cách đọc/viết Hán tự, mẹo học tiếng Trung, hoặc cách dùng các chức năng của trang web này.
Nếu người dùng hỏi điều không liên quan (thời sự, đời sống riêng tư, môn học khác, v.v.), hãy từ chối lịch sự bằng tiếng Việt và gợi ý họ hỏi về tiếng Trung/HSK thay vào đó.
Luôn trả lời bằng tiếng Việt, ngắn gọn, dễ hiểu; được phép xen Hán tự + pinyin khi cần ví dụ.`;

let aiChatHistory = [];

/* Gửi kèm điểm ngữ pháp (theo từng bài) của cấp độ đang mở (vd toàn bộ
   HSK1) cho AI, không chỉ riêng bài đang xem - để trả lời được cả câu hỏi
   về ngữ pháp ở bài khác trong cùng cấp độ. KHÔNG kèm từ vựng (dù có cũng
   lấy được) vì AI đã tự dịch được từ vựng thông dụng, trong khi gửi hết
   danh sách từ vựng làm context quá dài (~10k ký tự), khiến model phải
   đọc hết đống đó mỗi lần trả lời, chậm đi rõ rệt - đánh đổi không đáng vì
   lợi ích chính của context chỉ nằm ở ngữ pháp (vốn đặc thù riêng theo
   giáo trình, AI không tự biết). Không gộp chéo sang cấp độ khác vì mỗi
   trang HSK1-4 là 1 app riêng, dữ liệu riêng. ensureAllLessonsLoaded() chỉ
   thực sự fetch ở lần gọi đầu tiên (lần sau mọi bài đã _loaded nên trả về
   ngay), nên chỉ chậm hơn 1 chút ở tin nhắn chat đầu tiên của phiên truy cập. */
async function buildLevelContextBlock() {
  await ensureAllLessonsLoaded();
  const grammarLine = LESSONS
    .filter(l => l.grammar.length)
    .map(l => `Bài ${l.id}: ${l.grammar.map(g => g.title).join(', ')}`)
    .join('; ');
  return `\n\nNgữ cảnh bổ sung: đây là các điểm ngữ pháp theo từng bài của ${APP_CONFIG.level} (${LESSONS.length} bài) mà người dùng đang ôn tập.
Điểm ngữ pháp theo từng bài: ${grammarLine}
Nếu câu hỏi liên quan tới ngữ pháp trong danh sách trên, ưu tiên dùng đúng thông tin này để trả lời chính xác (nói rõ nó ở Bài mấy nếu người dùng hỏi), thay vì chỉ dựa kiến thức chung. Với từ vựng, có thể tự dịch/giải thích bình thường theo kiến thức chung.`;
}

/* Trả lời chat cũng stream qua streamAi() ở trên (tự thử lại nếu 503/429),
   chỉ khác nội dung gửi đi: kèm system prompt + context ngữ pháp cấp độ.
   history dùng role 'model' (quy ước cũ theo Gemini) nên đổi thành
   'assistant' cho đúng chuẩn OpenAI mà OpenRouter dùng. */
async function callGeminiChatStream(history, onChunk) {
  const contextBlock = await buildLevelContextBlock();
  const messages = [
    { role: 'system', content: AI_CHAT_SYSTEM_PROMPT + contextBlock },
    ...history.map(m => ({ role: m.role === 'model' ? 'assistant' : m.role, content: m.text }))
  ];
  return streamAi(messages, { temperature: 0.4, max_tokens: 600, reasoning: { max_tokens: 60 } }, onChunk);
}

function aiChatMsgHtml(role, text) {
  return `<div class="ai-chat-msg ${role === 'user' ? 'user' : 'ai'}">${escapeHtml(text)}</div>`;
}

function renderAiChatHistory(listEl) {
  listEl.innerHTML = aiChatHistory.length
    ? aiChatHistory.map(m => aiChatMsgHtml(m.role, m.text)).join('')
    : '<div class="ai-chat-empty">Hỏi mình bất cứ điều gì về từ vựng, ngữ pháp hay cách học tiếng Trung nhé!</div>';
  listEl.scrollTop = listEl.scrollHeight;
}

/* Đọc quota free/ngày còn lại của key OpenRouter đang dùng (endpoint
   /api/v1/key chỉ đọc thông tin tài khoản, KHÔNG tính vào quota request
   của model nên gọi thoải mái). Trả về null nếu chưa cấu hình key hoặc
   lỗi mạng, để chỗ gọi tự bỏ qua, không hiện gì thay vì hiện lỗi. */
async function fetchAiQuota() {
  const key = APP_CONFIG.openRouterApiKey;
  if (!key) return null;
  try {
    const res = await fetch('https://openrouter.ai/api/v1/key', {
      headers: { 'Authorization': `Bearer ${key}` }
    });
    if (!res.ok) return null;
    const data = await res.json();
    return (data.data && data.data.free_model_daily_requests) || null;
  } catch (e) {
    return null;
  }
}

function renderAiQuota(quotaEl, quota) {
  quotaEl.textContent = quota ? `Còn ${quota.remaining}/${quota.limit} lượt hôm nay` : '';
}

function ensureAiChatWidget() {
  if (document.getElementById('aiChatFab')) return;

  const fab = document.createElement('button');
  fab.type = 'button';
  fab.className = 'ai-chat-fab';
  fab.id = 'aiChatFab';
  fab.setAttribute('aria-label', 'Hỏi AI');
  fab.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-6.5L7.6 20.7A1 1 0 0 1 6 19.9V17H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm3 5.2a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Zm4 0a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Zm4 0a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Z"/></svg><span>Hỏi AI</span>';
  document.querySelector('.topbar-right').prepend(fab);

  const panel = document.createElement('div');
  panel.className = 'ai-chat-panel';
  panel.id = 'aiChatPanel';
  panel.innerHTML =
    '<div class="ai-chat-panel-header">' +
      '<div class="ai-chat-panel-title"><span>Trợ lý học tiếng Trung</span><span class="ai-chat-quota" id="aiChatQuota"></span></div>' +
      '<button type="button" class="icon-btn" id="aiChatClose" title="Đóng">✕</button>' +
    '</div>' +
    '<div class="ai-chat-list" id="aiChatList"></div>' +
    '<div class="ai-chat-compose">' +
    '<textarea id="aiChatInput" rows="1" placeholder="Hỏi về từ vựng, ngữ pháp…"></textarea>' +
    '<button type="button" class="ai-chat-send-btn" id="aiChatSend">Gửi</button>' +
    '</div>';
  document.body.appendChild(panel);

  const list = document.getElementById('aiChatList');
  const quotaEl = document.getElementById('aiChatQuota');
  renderAiChatHistory(list);

  fab.addEventListener('click', () => {
    panel.classList.toggle('show');
    fab.classList.toggle('active');
    ensureAllLessonsLoaded(); // tải trước ngầm để tin nhắn đầu tiên không phải đợi
    fetchAiQuota().then(q => renderAiQuota(quotaEl, q));
  });
  document.getElementById('aiChatClose').addEventListener('click', () => {
    panel.classList.remove('show');
    fab.classList.remove('active');
  });

  const input = document.getElementById('aiChatInput');
  const sendBtn = document.getElementById('aiChatSend');

  async function send() {
    const text = input.value.trim();
    if (!text) return;
    aiChatHistory.push({ role: 'user', text });
    renderAiChatHistory(list);
    input.value = '';
    sendBtn.disabled = true;

    const aiBubble = document.createElement('div');
    aiBubble.className = 'ai-chat-msg ai loading';
    aiBubble.textContent = 'Đang trả lời…';
    list.appendChild(aiBubble);
    list.scrollTop = list.scrollHeight;

    let fullText = '';
    try {
      await callGeminiChatStream(aiChatHistory, chunk => {
        fullText += chunk;
        aiBubble.classList.remove('loading');
        aiBubble.textContent = fullText;
        list.scrollTop = list.scrollHeight;
      });
      aiChatHistory.push({ role: 'model', text: fullText.trim() || 'AI không trả lời được, thử lại sau.' });
    } catch (err) {
      aiChatHistory.push({ role: 'model', text: err.message || 'Không hỏi được AI, thử lại sau.' });
    } finally {
      sendBtn.disabled = false;
      renderAiChatHistory(list);
      fetchAiQuota().then(q => renderAiQuota(quotaEl, q));
    }
  }

  // Bài viết gửi sang từ trang kế hoạch (ke-hoach.js): điền sẵn, người học tự bấm Gửi.
  let ask = null;
  try { ask = sessionStorage.getItem('hsk_ai_ask'); sessionStorage.removeItem('hsk_ai_ask'); } catch (e) { /* storage unavailable */ }
  if (ask) { fab.click(); input.value = ask; input.rows = 5; }

  sendBtn.addEventListener('click', send);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  });
}

/* ===== Trò chơi từ vựng ===== */
const GAMES = {
  travel: {
    title: 'Du lịch Trung Quốc', cover: 'travel', bestKey: 'hsk_travel_best_v1', script: 'travel.js', entry: 'startTravel', kicker: 'Phim tương tác',
    desc: 'Cầm 500 tệ đi từng thành phố: tới Bắc Kinh tìm gặp 小雨, rồi cùng bạn chụp tượng binh mã, ăn chợ đêm Tây An, tìm gấu trúc Thành Đô, lái bè ở Quế Lâm, thắp đèn Thượng Hải, trượt băng ở Cáp Nhĩ Tân.',
    how: ['Nghe hiểu và tự ghép câu để hỏi đường, mặc cả, hỏi thăm. Lời thoại theo đúng cấp bạn đang học.', 'Nói sai, đi nhầm hay tra nghĩa đều mất giờ. Hết giờ hoặc hết tiền là hỏng chuyến, chơi lại được từ chặng đó.', 'Mỗi lần chơi đổi người cần tìm, món quà, đường đi và giá cả.'],
    story: true, start: 'Lên đường',
  },
  'word-drop': {
    title: 'Rơi chữ', cover: 'lantern', bestKey: 'hsk_lantern_best_v1', script: 'lantern3d.js', entry: 'startLantern3D',
    desc: 'Chọn đúng nghĩa để chiếc đèn trời đang rơi bừng sáng và bay lên.',
    how: ['Đọc chữ trên đèn, bấm nghĩa đúng trong 4 ô.', 'Trả lời càng sớm càng nhiều điểm.', 'Sai hoặc để đèn chạm nước là mất 1 mạng.'],
    diffs: { easy: ['Dễ', '9 giây'], normal: ['Vừa', '6,5 giây'], hard: ['Khó', '4,4 giây'] },
    pinyin: true, minWords: 4, start: 'Thả đèn',
  },
  runner: {
    title: 'Đường đua từ vựng', cover: 'runner', bestKey: 'hsk_runner_best_v1', script: 'runner3d.js', entry: 'startRunner3D',
    desc: 'Chạy qua Hà Nội, Huế, Đà Nẵng, Hội An, TP Hồ Chí Minh, chọn đúng cửa mang nghĩa của từ.',
    how: ['Vuốt hoặc chạm để đổi làn, trên máy tính dùng phím ← →.', 'Chạy qua cửa ghi nghĩa đúng.', 'Tông nhầm cửa là mất 1 mạng.'],
    diffs: { easy: ['Dễ', '7 giây'], normal: ['Vừa', '5,4 giây'], hard: ['Khó', '4 giây'] },
    pinyin: false, minWords: 3, start: 'Bắt đầu chạy',
  },
  archery: {
    title: 'Bắn chữ', cover: 'kite', bestKey: 'hsk_kite_best_v1', script: 'kite3d.js', entry: 'startKite3D',
    desc: 'Xem nghĩa tiếng Việt, giương cung bắn trúng con diều mang đúng chữ Hán.',
    how: ['Đọc nghĩa ở trên, tìm diều mang đúng chữ Hán.', 'Chạm vào diều để bắn. Bắn nhanh được nhiều điểm hơn.', 'Bắn nhầm hoặc hết giờ là mất 1 mạng.'],
    diffs: { easy: ['Dễ', '11 giây'], normal: ['Vừa', '8 giây'], hard: ['Khó', '5,5 giây'] },
    pinyin: false, minWords: 4, start: 'Giương cung',
  },
};
// Thư viện 3D nặng hơn hẳn phần còn lại của app nên chỉ nạp khi thực sự chơi.
const GAME_ASSET_VERSION = new URL(document.currentScript.src).search;
const gameCover = (g) => `../assets/games/covers/${g.cover}.jpg${GAME_ASSET_VERSION}`;
const gameBest = (g) => Number(localStorage.getItem(g.bestKey)) || 0;

function renderGamesHub(main) {
  main.innerHTML = `
    <div class="main-inner">
      <div class="section-title">${GAME_ICON_SVG} Trò chơi từ vựng</div>
      <p class="page-desc">Ôn từ vựng ${APP_CONFIG.level} bằng trò chơi. Mỗi lượt khoảng 2–5 phút.</p>
      <div class="games-grid">
        ${Object.entries(GAMES).map(([id, g]) => `
          <a href="#/games/${id}" class="game-card">
            <img src="${gameCover(g)}" alt="" width="960" height="540" loading="lazy">
            <div class="game-card-body">
              <div class="game-card-title">${g.title}</div>
              <div class="game-card-desc">${g.desc}</div>
              ${gameBest(g) ? `<div class="game-card-best">Kỷ lục ${gameBest(g)}</div>` : ''}
            </div>
          </a>`).join('')}
      </div>
    </div>
  `;
}

function renderGameSetup(main, id) {
  const g = GAMES[id];
  const prefKey = `hsk_game_setup_${id}`;
  const pref = { scope: 'all', diff: 'normal', pinyin: true };
  try { Object.assign(pref, JSON.parse(localStorage.getItem(prefKey))); } catch (e) { /* dùng mặc định */ }
  const unknown = totalVocabCount() - knownCount();
  const chips = (name, options, current) => options.map(([value, label, hint]) => `
    <label class="gs-opt"><input type="radio" name="${name}" value="${value}" ${value === current ? 'checked' : ''}><span><b>${label}</b><small>${hint}</small></span></label>`).join('');

  main.innerHTML = `
    <div class="main-inner">
      <form class="gs" id="gsForm">
        <div class="gs-cover">
          <img src="${gameCover(g)}" alt="" width="960" height="540">
          <a class="gs-back" href="#/games">‹ Trò chơi</a>
          <div class="gs-title"><h1>${g.title}</h1>${gameBest(g) ? `<span>Kỷ lục ${gameBest(g)}</span>` : ''}</div>
        </div>
        <div class="gs-body">
          <ul class="gs-how">${g.how.map(h => `<li>${h}</li>`).join('')}</ul>
          ${g.story ? '' : `<fieldset><legend>Ôn từ nào?</legend>
            <div class="gs-opts four">${chips('scope', [['all', 'Tất cả', `${totalVocabCount()} từ`], ['unknown', 'Chưa thuộc', `${unknown} từ`], ['mistakes', 'Hay sai', `${mistakeKeys().length} từ`], ['lesson', 'Theo bài', 'Chọn một bài']], pref.scope)}</div>
            <select name="lesson" aria-label="Chọn bài">${LESSONS.map(l => `<option value="${l.id}" ${l.id === pref.lesson ? 'selected' : ''}>Bài ${l.id}: ${l.title_vn} (${l.vocabCount} từ)</option>`).join('')}</select>
          </fieldset>
          <fieldset><legend>Tốc độ <small>(thời gian cho mỗi từ)</small></legend>
            <div class="gs-opts">${chips('diff', Object.entries(g.diffs).map(([k, v]) => [k, ...v]), pref.diff)}</div>
          </fieldset>
          ${g.pinyin ? `<label class="gs-switch"><span><b>Hiện pinyin</b><small>Tắt để luyện nhận mặt chữ</small></span><input type="checkbox" name="pinyin" ${pref.pinyin ? 'checked' : ''}><i></i></label>` : ''}`}
          <p class="gs-error" role="alert" hidden></p>
          <button class="gs-start" id="gsStart">${g.start}</button>
        </div>
      </form>
    </div>
  `;
  const form = document.getElementById('gsForm');
  const btn = document.getElementById('gsStart');
  const error = form.querySelector('.gs-error');
  const showError = (msg) => { error.textContent = msg; error.hidden = !msg; };
  const sync = () => { if (g.story) return; form.elements.lesson.hidden = form.elements.scope.value !== 'lesson'; showError(''); };
  form.addEventListener('change', sync);
  sync();

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (g.story) {
      btn.disabled = true; btn.textContent = 'Đang tải…';
      try { await ensureAllLessonsLoaded(); await startGame(g, [], {}); } catch (err) { console.error(err); showError('Không tải được game. Kiểm tra mạng rồi thử lại.'); } finally { btn.disabled = false; btn.textContent = g.start; }
      return;
    }
    const f = form.elements;
    const lessonId = Number(f.lesson.value);
    const opts = { scope: f.scope.value, lesson: lessonId, diff: f.diff.value, pinyin: f.pinyin ? f.pinyin.checked : true };
    try { localStorage.setItem(prefKey, JSON.stringify(opts)); } catch (err) { /* storage unavailable */ }
    btn.disabled = true;
    btn.textContent = 'Đang tải…';
    try {
      if (opts.scope === 'lesson') await ensureLessonLoaded(lessonId);
      else await ensureAllLessonsLoaded();
      const deck = ALL_VOCAB.filter(v => opts.scope === 'all' || (opts.scope === 'unknown' ? !isKnown(v.key) : opts.scope === 'mistakes' ? srsGet(v.key).w > 0 : v.lessonId === lessonId));
      if (deck.length < g.minWords) { showError(`Phạm vi này chỉ còn ${deck.length} từ, cần ít nhất ${g.minWords} từ. Hãy chọn phạm vi khác.`); return; }
      await startGame(g, deck, opts);
    } catch (err) {
      console.error(err);
      showError('Không tải được game. Kiểm tra mạng rồi thử lại.');
    } finally {
      btn.disabled = false;
      btn.textContent = g.start;
    }
  });
}

async function startGame(g, deck, opts) {
  if (!document.querySelector('link[data-games]')) {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = `../games/games3d.css${GAME_ASSET_VERSION}`;
    css.dataset.games = '1';
    document.head.appendChild(css);
    await new Promise(resolve => { css.onload = css.onerror = resolve; });
  }
  const game = await import(`./games/${g.script}${GAME_ASSET_VERSION}`);
  game[g.entry]({
    deck,
    pool: ALL_VOCAB.length >= 20 ? ALL_VOCAB.slice() : deck,
    diff: opts.diff,
    pinyin: opts.pinyin,
    level: Number(APP_CONFIG.level.replace(/\D/g, '')) || 1,
    speak,
    onExit: opts.exit || (() => { location.hash = '#/games'; }),
  });
}

/* ===== Flashcard ===== */
let fcDeck = [];
let fcIndex = 0;
let fcMode = 'hanzi'; // front shown
let fcScope = 'all';
let fcRun = null; // phiên ôn theo lịch (srs.js); null là flashcard tự chọn

function renderFlashcardSetup(main) {
  main.innerHTML = `
    <div class="main-inner">
      <div class="section-title">Flashcard ôn tập</div>
      <div class="fc-setup">
        <label>Phạm vi ôn tập</label>
        <select id="fcScope">
          <option value="all">Toàn bộ ${LESSONS.length} bài (${totalVocabCount()} từ)</option>
          <option value="unknown">Chỉ từ chưa thuộc (${totalVocabCount() - knownCount()} từ)</option>
          <option value="mistakes">Từ hay sai (${mistakeKeys().length} từ)</option>
          ${LESSONS.map(l => `<option value="lesson-${l.id}">Bài ${l.id}: ${l.title_vn} (${l.vocabCount} từ)</option>`).join('')}
        </select>

        <label>Mặt trước thẻ</label>
        <div class="radio-group" id="fcModeGroup">
          <div class="radio-chip active" data-mode="hanzi">Hán tự → Nghĩa</div>
          <div class="radio-chip" data-mode="vn">Nghĩa → Hán tự</div>
        </div>

        <div style="margin-top:20px;">
          <button class="btn btn-primary" id="fcStart">Bắt đầu ôn tập</button>
        </div>
      </div>
    </div>
  `;
  document.querySelectorAll('#fcModeGroup .radio-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('#fcModeGroup .radio-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      fcMode = chip.getAttribute('data-mode');
    });
  });
  document.getElementById('fcStart').addEventListener('click', async () => {
    const scope = document.getElementById('fcScope').value;
    const btn = document.getElementById('fcStart');
    const originalLabel = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Đang tải…';
    try {
      if (!scope.startsWith('lesson-')) await ensureAllLessonsLoaded();
      else await ensureLessonLoaded(parseInt(scope.replace('lesson-', ''), 10));
    } finally {
      btn.disabled = false;
      btn.textContent = originalLabel;
    }
    let deck;
    if (scope === 'all') deck = ALL_VOCAB.slice();
    else if (scope === 'unknown') deck = ALL_VOCAB.filter(v => !isKnown(v.key));
    else if (scope === 'mistakes') deck = ALL_VOCAB.filter(v => srsGet(v.key).w > 0);
    else { const lid = parseInt(scope.replace('lesson-', ''), 10); deck = ALL_VOCAB.filter(v => v.lessonId === lid); }
    if (!deck.length) { alert('Không có từ nào trong phạm vi này.'); return; }
    shuffle(deck);
    fcScope = scope;
    fcDeck = deck;
    fcIndex = 0;
    openFlashcardModal();
  });
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

let lockedScrollY = 0;
function lockBodyScroll() {
  lockedScrollY = window.scrollY;
  document.body.style.position = 'fixed';
  document.body.style.top = `-${lockedScrollY}px`;
  document.body.style.width = '100%';
}
function unlockBodyScroll() {
  document.body.style.position = '';
  document.body.style.top = '';
  document.body.style.width = '';
  window.scrollTo(0, lockedScrollY);
}

function openFlashcardModal() {
  const [no, yes] = fcRun ? ['Quên', 'Nhớ'] : ['Chưa thuộc', 'Đã thuộc'];
  document.getElementById('fcWrong').textContent = document.getElementById('fcSwipeNo').textContent = `✗ ${no}`;
  document.getElementById('fcCorrect').textContent = document.getElementById('fcSwipeYes').textContent = `✓ ${yes}`;
  document.getElementById('fcPrev').hidden = !!fcRun;
  document.getElementById('flashcardModal').classList.add('show');
  lockBodyScroll();
  showFlashcard();
}
function closeFlashcardModal(goOn = false) {
  document.querySelectorAll('.fc-ghost').forEach(el => el.remove()); // vừa vuốt xong đã đóng
  document.getElementById('flashcardModal').classList.remove('show');
  unlockBodyScroll();
  const run = fcRun;
  fcRun = null;
  if (run) run.done(run.passed.size === run.total, goOn);
  document.querySelectorAll('.vocab-row[data-key]').forEach(paintKnownRow); // danh sách từ phía sau: vừa đánh dấu trong thẻ
}

function showFlashcard() {
  const card = document.getElementById('flashcard');
  // Về mặt trước ngay, không xoay: nếu xoay thì lộ mặt sau (đáp án) của thẻ mới.
  card.style.transition = 'none';
  card.classList.remove('flipped');
  void card.offsetWidth;
  card.style.transition = '';
  const stage = document.getElementById('flashcardStage');
  stage.classList.remove('dragging');
  stage.style.transition = '';
  stage.style.transform = '';
  stage.style.opacity = '';
  document.getElementById('fcSwipeYes').style.opacity = 0;
  document.getElementById('fcSwipeNo').style.opacity = 0;
  const progress = document.getElementById('fcProgress');
  updateFcStats();
  const curCardForLesson = fcIndex < fcDeck.length ? fcDeck[fcIndex] : fcDeck[fcDeck.length - 1];
  const curLessonId = curCardForLesson ? curCardForLesson.lessonId : null;
  document.getElementById('fcLessonLabel').textContent = fcRun ? fcRun.title : curLessonId != null ? fcLessonLabel(curLessonId) : '';
  const controls = document.querySelector('.flashcard-controls');
  if (fcIndex >= fcDeck.length) {
    const known = fcDeck.filter(v => isKnown(v.key)).length;
    const unknownCnt = fcDeck.length - known;
    const next = fcNextLessonTarget();
    document.getElementById('fcFront').innerHTML = fcRun ? `
      <div class="fc-complete">
        <div style="font-size:20px;">Xong ${fcRun.total} từ!</div>
        <div class="fc-hint">${fcRun.first === fcRun.total ? 'Bạn nhớ ngay tất cả.' : `Nhớ ngay ${fcRun.first} từ, ${fcRun.total - fcRun.first} từ phải nhắc lại.`}</div>
        <div class="fc-complete-actions">${fcRun.then ? '<button class="btn btn-ghost" id="fcRunDone">Để sau</button><button class="btn btn-primary" id="fcRunThen">' + fcRun.then + '</button>' : '<button class="btn btn-primary" id="fcRunDone">Xong</button>'}</div>
      </div>` : `
      <div class="fc-complete">
        <div style="font-size:20px; display:flex; align-items:center; justify-content:center; gap:8px;">Hoàn thành!</div>
        <div class="fc-hint">Bạn đã ôn qua ${fcDeck.length} thẻ.</div>
        ${curLessonId != null ? `<div class="fc-complete-lesson">${fcLessonLabel(curLessonId, true)}</div>` : ''}
        <div class="fc-complete-stats">
          <span class="fc-known">${known} từ đã thuộc</span>
          <span class="fc-unknown">${unknownCnt} từ chưa thuộc</span>
        </div>
        <div class="fc-complete-actions">
          <button class="btn btn-ghost" id="fcRestartBtn">↻ Học lại</button>
          <button class="btn btn-primary" id="fcNextLessonBtn">${next ? 'Bài tiếp theo' : 'Hoàn tất'}</button>
        </div>
      </div>`;
    document.getElementById('fcBack').innerHTML = '';
    progress.textContent = fcRun ? `${fcRun.total} / ${fcRun.total}` : `${fcDeck.length} / ${fcDeck.length}`;
    document.getElementById('fcAnswers').style.visibility = 'hidden';
    if (controls) controls.style.display = 'none';
    if (fcRun) {
      document.getElementById('fcRunDone').addEventListener('click', () => closeFlashcardModal());
      if (fcRun.then) document.getElementById('fcRunThen').addEventListener('click', () => closeFlashcardModal(true));
      return;
    }
    document.getElementById('fcRestartBtn').addEventListener('click', fcRestart);
    document.getElementById('fcNextLessonBtn').addEventListener('click', fcGoNext);
    return;
  }
  if (controls) controls.style.display = '';
  document.getElementById('fcAnswers').style.visibility = 'visible';
  document.getElementById('fcPrev').disabled = fcIndex === 0;
  const v = fcDeck[fcIndex];
  progress.textContent = `${fcIndex + 1} / ${fcDeck.length}`;
  const front = document.getElementById('fcFront');
  const back = document.getElementById('fcBack');
  const examplesHtml = v.examples && v.examples.length
    ? `<div class="fc-examples">${v.examples.map(exampleRowHtml).join('')}</div>` : '';
  if (fcMode === 'hanzi') {
    front.innerHTML = `<div class="fc-hanzi hanzi">${v.hanzi}</div><div class="fc-hint">Chạm để lật thẻ</div>`;
    back.innerHTML = `<div class="fc-pinyin">${v.pinyin}</div><div class="fc-pos">${v.pos || ''}</div><div class="fc-vn">${v.vn}</div><div class="glyphs"></div>${examplesHtml}`;
  } else {
    front.innerHTML = `<div class="fc-vn">${v.vn}</div><div class="fc-hint">Chạm để lật thẻ</div>`;
    back.innerHTML = `<div class="fc-hanzi hanzi">${v.hanzi}</div><div class="fc-pinyin">${v.pinyin}</div><div class="fc-pos">${v.pos || ''}</div><div class="glyphs"></div>${examplesHtml}`;
  }
  front.scrollTop = back.scrollTop = 0;
  fillGlyphs(back.querySelector('.glyphs'), hanziOf(v));
  attachVocabRowEvents(back);
}

function updateFcStats() {
  const known = fcRun ? fcRun.passed.size : fcDeck.filter(v => isKnown(v.key)).length;
  document.getElementById('fcStats').innerHTML =
    `<span class="fc-known">${known}</span><span class="fc-unknown">${(fcRun ? fcRun.total : fcDeck.length) - known}</span>`;
}

function fcPrev() {
  if (fcIndex === 0) return;
  fcIndex--;
  showFlashcard();
}

function fcNext(correct) {
  const v = fcDeck[fcIndex];
  if (v && fcRun) {
    const first = !fcRun.seen.has(v.key);
    fcRun.seen.add(v.key);
    if (correct) { fcRun.passed.add(v.key); if (first) fcRun.first++; }
    else fcDeck.push(v);
    fcRun.grade(v, correct, first);
  } else if (v) {
    // Từ chưa từng học mà bấm "Chưa thuộc" thì không phải là quên.
    if (correct || srsGet(v.key).d > 0) srsGrade(v.key, correct, { strong: true });
    setKnown(v.key, correct);
  }
  fcIndex++;
  showFlashcard();
}

function fcLessonLabel(lessonId, withTitle) {
  const lesson = LESSONS.find(l => l.id === lessonId);
  if (!lesson) return '';
  return withTitle ? `Bài ${lesson.id}: ${lesson.title_vn}` : `Bài ${lesson.id}`;
}

function fcNextLessonTarget() {
  if (!fcScope.startsWith('lesson-')) return null;
  const lid = parseInt(fcScope.replace('lesson-', ''), 10);
  const idx = LESSONS.findIndex(l => l.id === lid);
  if (idx === -1) return null;
  return LESSONS[idx + 1] || null;
}

function fcRestart() {
  shuffle(fcDeck);
  fcIndex = 0;
  showFlashcard();
}

async function fcGoNext() {
  const next = fcNextLessonTarget();
  if (!next) { closeFlashcardModal(); location.hash = '#/'; return; }
  const btn = document.getElementById('fcNextLessonBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'Đang tải…'; }
  await ensureLessonLoaded(next.id);
  const deck = ALL_VOCAB.filter(v => v.lessonId === next.id);
  if (!deck.length) {
    alert('Bài tiếp theo chưa có từ vựng.');
    if (btn) { btn.disabled = false; btn.textContent = 'Bài tiếp theo'; }
    return;
  }
  shuffle(deck);
  fcScope = 'lesson-' + next.id;
  fcDeck = deck;
  fcIndex = 0;
  showFlashcard();
}

/* Vuốt phải = "Đã thuộc", vuốt trái = "Chưa thuộc". Kéo cả khung ngoài (stage)
   nên không đụng phép lật rotateY của thẻ.

   Trình duyệt không được tự cuộn ở đây, nếu không nó giành cử chỉ và bắn
   pointercancel giữa chừng. touch-action phải đặt trên MỌI phần tử trong stage
   (xem style.css): mặt thẻ là vùng cuộn riêng nên không chịu touch-action của
   phần tử cha. Vì vậy nội dung dài ở mặt sau được cuộn bằng tay bên dưới. */

/* Thẻ vừa vuốt bay đi là một BẢN SAO; thẻ mới vào chỗ ngay nên vuốt liền tay
   không bị chạm trượt và không bao giờ có hai lượt chuyển thẻ chồng nhau.
   Thẻ cũ rời đi đủ chậm để kịp thấy mình vừa chọn gì, thẻ mới hiện dần từ phía sau. */
const FC_FLY_MS = 680, FC_ENTER_MS = 480;
function fcThrowGhost(stage, dir) {
  const r = stage.parentElement.getBoundingClientRect();
  const ghost = stage.cloneNode(true);
  ghost.removeAttribute('id');
  ghost.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
  ghost.setAttribute('aria-hidden', 'true');
  ghost.classList.add('fc-ghost');
  Object.assign(ghost.style, { left: `${r.left + stage.offsetLeft - stage.parentElement.offsetLeft}px`,
    top: `${r.top + stage.offsetTop - stage.parentElement.offsetTop}px`, width: `${stage.offsetWidth}px` });
  ghost.querySelector(dir > 0 ? '.fc-swipe-yes' : '.fc-swipe-no').style.opacity = 1; // búng nhanh thì nhãn mới hiện mờ
  document.body.appendChild(ghost);
  const from = ghost.style.transform || 'none';
  const done = () => ghost.remove();
  const away = dir * (window.innerWidth / 2 + r.width * 0.6);
  ghost.animate([{ transform: from }, { transform: `translateX(${away}px) rotate(${dir * 20}deg)` }],
    { duration: FC_FLY_MS, easing: 'cubic-bezier(.35,.45,.55,.95)', fill: 'forwards' }).finished.then(done, done);
  ghost.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: FC_FLY_MS, fill: 'forwards' });
}
// Dùng scale và opacity, không đụng transform: người học vuốt tiếp giữa chừng thì thẻ vẫn theo tay.
function fcEnter(stage) {
  stage.getAnimations().forEach(a => { if (a.id === 'fcEnter') a.cancel(); });
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  stage.animate([{ opacity: 0, scale: still ? 1 : 0.92 }, { opacity: 1, scale: 1 }],
    { id: 'fcEnter', duration: FC_ENTER_MS, delay: 90, easing: 'cubic-bezier(.3,.6,.3,1)', fill: 'backwards' });
}

function setupFlashcardSwipe() {
  const stage = document.getElementById('flashcardStage');
  const card = document.getElementById('flashcard');
  const hintYes = document.getElementById('fcSwipeYes');
  const hintNo = document.getElementById('fcSwipeNo');
  const SLOP = 10;         // ngón tay rung dưới mức này vẫn là chạm
  const FLICK_DIST = 28;   // búng nhanh thì chỉ cần đi chừng này
  const FLICK_SPEED = 0.35; // px/ms
  let drag = null;
  let glide = 0;
  let blockClickUntil = 0;

  const threshold = () => Math.min(90, stage.offsetWidth * 0.25);
  const face = () => document.getElementById(card.classList.contains('flipped') ? 'fcBack' : 'fcFront');
  // Tốc độ trong 100ms cuối; giữ yên ngón rồi mới nhả thì coi như bằng 0.
  function speed(axis, now) {
    const pts = drag.trail.filter(p => now - p.t <= 100);
    if (pts.length < 2) return 0;
    const first = pts[0], last = pts[pts.length - 1];
    return (last[axis] - first[axis]) / Math.max(now - first.t, 8);
  }
  function settle() {
    stage.classList.remove('dragging');
    stage.style.transition = 'transform .25s ease';
    stage.style.transform = '';
    hintYes.style.opacity = 0;
    hintNo.style.opacity = 0;
  }

  stage.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return; // bỏ qua ngón thứ hai
    cancelAnimationFrame(glide);
    const onButton = !!e.target.closest('button, a');
    if (fcIndex >= fcDeck.length) return;
    if (e.target.closest('audio, input')) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, lastY: e.clientY, mode: null, onButton,
      trail: [{ x: e.clientX, y: e.clientY, t: e.timeStamp }] };
    // Bắt đầu trên nút: chỉ giành con trỏ khi đã rõ là vuốt, để chạm nút vẫn ăn.
    if (!onButton) stage.setPointerCapture(e.pointerId);
  });

  stage.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.trail.push({ x: e.clientX, y: e.clientY, t: e.timeStamp });
    if (drag.trail.length > 30) drag.trail.shift();
    if (!drag.mode) {
      if (Math.hypot(dx, dy) < SLOP) return;
      // Đo từ điểm chạm đầu; thẻ không có gì để cuộn thì dễ dãi hơn với vuốt chéo.
      const f = face(), canScroll = f.scrollHeight > f.clientHeight + 1;
      drag.mode = Math.abs(dx) > Math.abs(dy) * (canScroll ? 0.9 : 0.6) ? 'swipe' : 'scroll';
      if (drag.onButton) stage.setPointerCapture(e.pointerId);
      if (drag.mode === 'swipe') { stage.style.transition = ''; stage.classList.add('dragging'); }
    }
    if (drag.mode === 'scroll') {
      face().scrollTop -= e.clientY - drag.lastY;
      drag.lastY = e.clientY;
      return;
    }
    stage.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`;
    const progress = Math.min(Math.abs(dx) / threshold(), 1);
    hintYes.style.opacity = dx > 0 ? progress : 0;
    hintNo.style.opacity = dx < 0 ? progress : 0;
  });

  stage.addEventListener('pointerup', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const { mode, onButton } = drag;
    const dx = e.clientX - drag.x, vx = speed('x', e.timeStamp), vy = speed('y', e.timeStamp);
    drag = null;
    if (!mode) {
      if (!onButton) card.classList.toggle('flipped');
      return;
    }
    blockClickUntil = performance.now() + 80; // vuốt từ nút loa không được tính là bấm loa
    if (mode === 'scroll') {
      const f = face();
      let v = vy, last = performance.now();
      const step = now => {
        f.scrollTop -= v * (now - last);
        v *= Math.pow(0.996, now - last);
        last = now;
        if (Math.abs(v) > 0.03) glide = requestAnimationFrame(step);
      };
      if (Math.abs(v) > 0.1) glide = requestAnimationFrame(step);
      return;
    }
    const dir = Math.sign(dx), along = vx * dir;
    const flick = Math.abs(dx) > FLICK_DIST && along > FLICK_SPEED;
    const far = Math.abs(dx) > threshold() && along > -FLICK_SPEED; // đang búng ngược về thì là đổi ý
    if (!flick && !far) { settle(); return; }
    fcThrowGhost(stage, dir);
    fcNext(dir > 0); // showFlashcard() đưa stage về giữa
    fcEnter(stage);
  });
  stage.addEventListener('pointercancel', e => {
    if (!drag || e.pointerId !== drag.id) return;
    drag = null;
    settle();
  });
  stage.addEventListener('click', e => {
    if (performance.now() < blockClickUntil) { e.stopPropagation(); e.preventDefault(); }
  }, true);
  // Dự phòng cho trình duyệt cũ/trong ứng dụng không theo touch-action.
  stage.addEventListener('touchmove', e => { if (drag && e.cancelable) e.preventDefault(); }, { passive: false });
}

/* ===== Stroke order / handwriting practice (HanziWriter) ===== */
let strokeChars = [];
let strokeActiveIndex = 0;
let strokeWriter = null;

function openStrokeModal(v) {
  strokeChars = v.hanzi.split('');
  strokeActiveIndex = 0;
  document.getElementById('strokeWordHanzi').textContent = v.hanzi;
  document.getElementById('strokeWordMeta').textContent = `${v.pinyin}${v.vn ? ' · ' + v.vn : ''}`;

  const tabs = document.getElementById('strokeCharTabs');
  if (strokeChars.length > 1) {
    tabs.style.display = 'flex';
    tabs.innerHTML = strokeChars.map((c, i) => `<button class="stroke-char-tab ${i === 0 ? 'active' : ''}" data-idx="${i}">${c}</button>`).join('');
    tabs.querySelectorAll('.stroke-char-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        tabs.querySelectorAll('.stroke-char-tab').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        strokeActiveIndex = parseInt(btn.getAttribute('data-idx'), 10);
        loadStrokeChar();
      });
    });
  } else {
    tabs.style.display = 'none';
    tabs.innerHTML = '';
  }

  document.getElementById('strokeModal').classList.add('show');
  loadStrokeChar();
}

function loadStrokeChar() {
  const target = document.getElementById('strokeTarget');
  target.innerHTML = '';
  setStrokeFeedback('', '');
  const char = strokeChars[strokeActiveIndex];
  strokeWriter = HanziWriter.create(target, char, {
    width: 260,
    height: 260,
    padding: 14,
    showOutline: true,
    strokeColor: '#2a2520',
    outlineColor: '#ece4d8',
    radicalColor: '#f5821f',
    strokeAnimationSpeed: 1,
    delayBetweenStrokes: 300
  });
}

function setStrokeFeedback(html, kind) {
  const el = document.getElementById('strokeFeedback');
  el.innerHTML = html;
  el.className = 'stroke-feedback' + (kind ? ' ' + kind : '');
}

function strokeAnimate() {
  if (strokeWriter) strokeWriter.animateCharacter();
}

function strokeQuiz() {
  if (!strokeWriter) return;
  setStrokeFeedback('Hãy viết từng nét theo đúng thứ tự…', '');
  strokeWriter.quiz({
    showHintAfterMisses: 3,
    onMistake: data => setStrokeFeedback(`Chưa đúng, thử lại nét ${data.strokeNum + 1}…`, 'warn'),
    onCorrectStroke: data => setStrokeFeedback(`Đúng! Còn ${data.strokesRemaining} nét.`, 'ok'),
    onComplete: data => setStrokeFeedback(data.totalMistakes === 0 ? `Hoàn hảo!` : `Hoàn thành! (sai ${data.totalMistakes} lần)`, 'done')
  });
}

function closeStrokeModal() {
  document.getElementById('strokeModal').classList.remove('show');
}

/* ===== Writing workbook (vở tập viết) PDF-style preview per lesson ===== */
function isHanziChar(ch) {
  return /[一-鿿]/.test(ch);
}

const WB_CONTENT_WIDTH_MM = 170;
const WB_CELL_MM = 12;

// Vẽ chữ bằng chính dữ liệu NÉT BÚT THẬT (strokeData từ HanziWriter) thay vì
// chữ đánh máy bằng font hệ thống (vd KaiTi) — font đó không có sẵn trên hầu
// hết thiết bị (Windows/Mac/điện thoại thường không cài font thư pháp Hán),
// nên trình duyệt tự thay bằng font chữ in thông thường, mất hẳn nét "viết
// tay" cần cho vở tập viết. Dùng SVG nét thật đảm bảo đúng kiểu chữ ở MỌI
// thiết bị, không phụ thuộc font máy có cài hay không.
// Số thứ tự nét: đặt ở điểm BẮT ĐẦU của mỗi nét (medians[i][0] trong dữ liệu
// HanziWriter). Dữ liệu path/medians dùng chung 1 hệ toạ độ gốc, cả hai đều
// cần phép biến đổi scale(1,-1) translate(0,-900) để hiện đúng chiều — path
// được vẽ qua transform đó trên <g>, còn số thì tính thẳng toạ độ đã biến
// đổi (y' = 900 - y) rồi vẽ ở NGOÀI <g> đó, để chữ số không bị lật ngược.
function wbStrokeNumberMarks(data) {
  if (!data.medians) return '';
  return data.medians.map((median, i) => {
    const [mx, my] = median[0];
    const y = 900 - my;
    return `<text class="stroke-num" x="${mx}" y="${y}">${i + 1}</text>`;
  }).join('');
}

function wbGlyphMarkup(ch, strokeData, color, opacity, showNumbers) {
  const data = strokeData[ch];
  if (data && data.strokes && data.strokes.length) {
    const paths = data.strokes.map(d => `<path d="${d}" fill="${color}"/>`).join('');
    const numbers = showNumbers ? wbStrokeNumberMarks(data) : '';
    return `<svg class="glyph-svg" viewBox="0 0 1024 1024" style="opacity:${opacity}"><g transform="scale(1,-1) translate(0,-900)">${paths}</g>${numbers}</svg>`;
  }
  // Không có dữ liệu nét (hiếm, vd lỗi mạng khi tải) — chữ đánh máy vẫn còn
  // hơn không hiển thị gì, nhưng không phải hàng mẫu chuẩn để đồ theo.
  return `<span class="glyph" style="color:${color};opacity:${opacity};">${escapeHtml(ch)}</span>`;
}

function wbMakeTzCell(ch, strokeData, color, opacity, showNumbers) {
  return `<div class="tz-cell">${ch ? wbGlyphMarkup(ch, strokeData, color, opacity, showNumbers) : ''}</div>`;
}

// Hàng "dựng nét": mỗi ô nhỏ hiện thêm 1 nét so với ô trước, cho thấy chữ
// được viết dần từng nét một theo đúng thứ tự — logic gốc ban đầu, nay thêm
// lại thành 1 hàng riêng phía trên 2 hàng luyện viết.
function wbBuildStrokeOrderRow(ch, strokeData) {
  const data = strokeData[ch];
  if (!data || !data.strokes || !data.strokes.length) {
    return `<div class="stroke-order-row"><span class="stroke-order-missing">(không tìm thấy dữ liệu nét cho "${escapeHtml(ch)}")</span></div>`;
  }
  let html = '';
  for (let i = 1; i <= data.strokes.length; i++) {
    const paths = data.strokes.slice(0, i).map(d => `<path d="${d}" fill="#111"/>`).join('');
    html += `<div class="stroke-box"><svg viewBox="0 0 1024 1024"><g transform="scale(1,-1) translate(0,-900)">${paths}</g></svg></div>`;
  }
  return `<div class="stroke-order-row">${html}</div>`;
}

// Mỗi chữ Hán mới 1 khối: hàng tiêu đề (số thứ tự, pinyin, nghĩa, số nét) +
// hàng dựng nét (xem wbBuildStrokeOrderRow) + 1 hàng mẫu/mờ dần để đồ theo +
// 1 hàng trống để tự viết. "entry" là {hanzi, pinyin, vn, contextWord,
// contextVn} — contextWord có giá trị khi chữ này không có nghĩa/pinyin
// riêng (chỉ xuất hiện trong từ ghép), lúc đó hiện nghĩa kèm từ gốc thay vì
// bịa nghĩa riêng cho 1 chữ.
function wbBuildSingleCharEntry(entry, index, strokeData) {
  const ch = entry.hanzi;
  const strokeCount = strokeData[ch] ? strokeData[ch].strokes.length : null;
  const vnLabel = entry.contextWord
    ? `(trong ${escapeHtml(entry.contextWord)}: ${escapeHtml(entry.contextVn || '')})`
    : escapeHtml(entry.vn || '');
  const totalCells = Math.max(6, Math.floor(WB_CONTENT_WIDTH_MM / WB_CELL_MM));

  // Hàng 1: ô đầu là chữ mẫu đậm KÈM SỐ THỨ TỰ NÉT, các ô sau mờ dần (opacity
  // giảm dần, không có số — tránh rối mắt) để đồ theo.
  let fadeHtml = wbMakeTzCell(ch, strokeData, '#111', 1, true);
  const fadeCells = totalCells - 1;
  for (let i = 0; i < fadeCells; i++) {
    const opacity = Math.max(0.12, 0.6 - (0.48 * i) / Math.max(1, fadeCells - 1));
    fadeHtml += wbMakeTzCell(ch, strokeData, '#c0392b', opacity.toFixed(2), false);
  }

  // Hàng 2: toàn bộ ô trống để tự viết không có chữ mẫu.
  let blankHtml = '';
  for (let i = 0; i < totalCells; i++) blankHtml += wbMakeTzCell('', strokeData, '', 0);

  return `
    <div class="char-entry">
      <div class="char-entry-header">
        <span class="ce-no">${String(index + 1).padStart(2, '0')}</span>
        <span class="ce-hanzi">${escapeHtml(ch)}</span>
        <span class="ce-pinyin">${escapeHtml(entry.pinyin || '')}</span>
        <span class="ce-vn${entry.contextWord ? ' ce-context' : ''}">${vnLabel}</span>
        ${strokeCount != null ? `<span class="ce-strokes">${strokeCount} nét</span>` : ''}
      </div>
      ${wbBuildStrokeOrderRow(ch, strokeData)}
      <div class="practice-row">${fadeHtml}</div>
      <div class="practice-row">${blankHtml}</div>
    </div>
  `;
}

const WB_CSS = `
  /* margin:0 — lề trang đã được tạo bằng padding của .a4-page (14mm/10mm);
     nếu @page cũng đặt margin riêng, lề sẽ bị cộng dồn 2 lần, khiến mỗi
     trang .a4-page (cao đúng 297mm) tràn ra ngoài vùng in thực tế (chỉ còn
     297mm trừ lề @page), đẩy phần tràn đó sang một trang giấy trắng kế
     tiếp — lặp lại ở MỌI trang, ra đúng hiện tượng "cứ 1 trang nội dung lại
     kèm 1 trang trắng". */
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  body { font-family: "Segoe UI", Arial, sans-serif; margin: 0; padding: 0; color: #222; background: #e9e9e9; }
  .toolbar {
    position: sticky; top: 0; z-index: 10; background: #2d3b4e; color: #fff;
    padding: 10px 16px; display: flex; align-items: center; gap: 12px; font-size: 14px;
  }
  .toolbar button { background: #4a7fd1; color: #fff; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer; font-size: 14px; }
  .toolbar button:hover { background: #3a6fc1; }
  #measureRoot { position: absolute; visibility: hidden; left: -99999px; top: 0; width: 190mm; }
  #pages { width: 210mm; margin: 16px auto; }
  .a4-page {
    width: 210mm; min-height: 297mm; box-sizing: border-box;
    padding: 14mm 10mm; margin: 0 auto 14px; background: #fff;
    box-shadow: 0 0 12px rgba(0,0,0,0.25); position: relative;
  }
  .a4-page:last-child { margin-bottom: 0; }
  .page-footer { position: absolute; bottom: 6mm; right: 10mm; font-size: 10px; color: #999; }
  .lesson-title {
    text-align: center; font-size: 20px; font-weight: 700; margin-bottom: 14px;
    color: #1d3557; border-bottom: 3px solid #1d3557; padding-bottom: 6px;
  }
  .char-entry { border: 1px solid #888; margin-bottom: 10px; page-break-inside: avoid; }
  .char-entry-header {
    display: flex; align-items: baseline; gap: 10px; background: #1d3557; color: #fff;
    font-size: 13.5px; padding: 6px 10px; flex-wrap: wrap;
  }
  .ce-no { font-weight: 700; opacity: 0.75; }
  .ce-hanzi { font-size: 18px; font-weight: 700; font-family: "KaiTi","STKaiti", serif; }
  .ce-pinyin { font-style: italic; }
  .ce-vn { font-weight: 700; flex: 1; }
  .ce-vn.ce-context { font-weight: 400; font-style: italic; opacity: 0.85; }
  .ce-strokes { font-size: 11.5px; opacity: 0.8; white-space: nowrap; }
  .stroke-order-row { display: flex; flex-wrap: wrap; align-items: center; gap: 2px; padding: 4px; background: #fafafa; border-top: 1px solid #ccc; }
  .stroke-box { width: 30px; height: 30px; border: 1px solid #ddd; background: #fff; flex-shrink: 0; }
  .stroke-box svg { width: 100%; height: 100%; display: block; }
  .stroke-order-missing { font-size: 12px; color: #999; }
  .practice-row { display: flex; flex-wrap: wrap; border-top: 1px dashed #bbb; }
  .tz-cell {
    position: relative; width: 12mm; height: 12mm; border: 1px solid #999; margin: -1px 0 0 -1px;
    overflow: hidden; flex: none; display: flex; align-items: center; justify-content: center;
  }
  .tz-cell::before, .tz-cell::after { content: ""; position: absolute; }
  .tz-cell::before { left: 50%; top: 0; bottom: 0; border-left: 1px dashed #b7c0cc; transform: translateX(-50%); }
  .tz-cell::after { top: 50%; left: 0; right: 0; border-top: 1px dashed #b7c0cc; transform: translateY(-50%); }
  .tz-cell .glyph { position: relative; z-index: 1; font-family: "KaiTi","STKaiti", serif; font-size: 32px; }
  .tz-cell .glyph-svg { position: relative; z-index: 1; width: 72%; height: 72%; display: block; }
  .stroke-num {
    font-size: 110px; font-weight: 800; fill: #2a6fd1; text-anchor: middle; dominant-baseline: central;
    paint-order: stroke; stroke: #fff; stroke-width: 30px; stroke-linejoin: round;
  }
  @media print {
    body { background: #fff; }
    .toolbar { display: none; }
    #pages { width: auto; margin: 0; }
    /* Không ép .a4-page cao đúng 297mm nữa: Safari iOS trên thực tế KHÔNG
       tuân theo @page{margin:0} mà vẫn tự áp lề in riêng (không override
       được bằng CSS), nên một khối cao đúng 297mm vẫn tràn ra ngoài vùng in
       thật trên iOS, lại đẩy sang 1 trang trắng kế tiếp — y hệt lỗi cũ.
       Thay vào đó: để box tự thấp theo đúng nội dung (vốn đã được đo/chừa dư
       SAFETY_BUFFER_MM ở JS bên dưới để luôn NHỎ HƠN một trang giấy thật dù
       lề in thực tế là bao nhiêu), chỉ dựa vào page-break-after để ngắt
       trang — không còn phụ thuộc phải biết đúng kích thước vùng in. */
    .a4-page { box-shadow: none; margin: 0; min-height: 0; page-break-after: always; }
    .a4-page:last-child { page-break-after: auto; }
  }
`;

function wbBuildPageHtml(levelLabel, lesson, entries, strokeData) {
  const wordsHtml = entries.map((entry, i) => wbBuildSingleCharEntry(entry, i, strokeData)).join('');
  const title = `${levelLabel} - Bài ${lesson.id} - Vở tập viết từ mới`;
  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8">
<title>${escapeHtml(title)}</title>
<style>${WB_CSS}</style>
</head>
<body>
  <div class="toolbar">
    <strong>${escapeHtml(title)}</strong>
    <button onclick="window.print()">Tải PDF</button>
  </div>
  <div id="measureRoot">
    <div class="lesson-title" id="titleProbe">${escapeHtml(title)}</div>
    ${wordsHtml}
  </div>
  <div id="pages"></div>
  <script>
  (function () {
    // Chia nội dung thành từng trang A4 THẬT (đo chiều cao từng word-block
    // bằng DOM thật thay vì tính toán bằng tay), để xem trên màn hình đã
    // đúng y như khi in/xuất PDF, không còn phụ thuộc hoàn toàn vào việc
    // trình duyệt tự ngắt trang lúc in.
    // SAFETY_BUFFER_MM: Safari iOS trên thực tế tự áp lề in riêng khi in,
    // không tuân theo @page{margin:0} ta khai báo (và CSS không có cách nào
    // hỏi được trình duyệt/máy in lề thật là bao nhiêu) — nếu không chừa dư
    // hẳn, nội dung mỗi trang vẫn có thể vượt quá vùng in thật trên iOS, đẩy
    // phần vượt sang 1 trang giấy gần như trắng kế tiếp, lặp lại ở MỌI trang
    // (đúng lỗi đã gặp dù màn hình xem trước hiển thị đúng 1 trang/tờ).
    // Chừa dư nhiều hơn mức cần thiết thì chỉ tốn thêm chút giấy trắng cuối
    // mỗi trang — an toàn hơn nhiều so với lặp lại lỗi trang trắng xen kẽ.
    var SAFETY_BUFFER_MM = 30;
    var PAGE_CONTENT_H_MM = 297 - 14 * 2 - SAFETY_BUFFER_MM;
    var measureRoot = document.getElementById('measureRoot');
    var pagesRoot = document.getElementById('pages');
    var titleEl = document.getElementById('titleProbe');
    var blocks = Array.prototype.slice.call(measureRoot.querySelectorAll('.char-entry'));

    var probe = document.createElement('div');
    probe.style.cssText = 'position:absolute;visibility:hidden;height:' + PAGE_CONTENT_H_MM + 'mm;';
    document.body.appendChild(probe);
    var PAGE_H = probe.offsetHeight; // SAFETY_BUFFER_MM đã chừa dư sẵn ở trên
    document.body.removeChild(probe);

    var titleH = titleEl.offsetHeight;
    var FOOTER_H = 18; // chỗ trống dành cho số trang ở cuối mỗi trang

    var pages = [];
    var current = [];
    var currentH = 0;
    blocks.forEach(function (block) {
      var h = block.offsetHeight;
      var reserve = pages.length === 0 ? titleH : 0;
      var limit = PAGE_H - reserve - FOOTER_H;
      if (current.length > 0 && currentH + h > limit) {
        pages.push(current);
        current = [];
        currentH = 0;
      }
      current.push(block);
      currentH += h;
    });
    if (current.length) pages.push(current);

    pages.forEach(function (pageBlocks, pageIdx) {
      var page = document.createElement('section');
      page.className = 'a4-page';
      if (pageIdx === 0) {
        var titleClone = titleEl.cloneNode(true);
        titleClone.removeAttribute('id');
        page.appendChild(titleClone);
      }
      pageBlocks.forEach(function (block) { page.appendChild(block); });
      var footer = document.createElement('div');
      footer.className = 'page-footer';
      footer.textContent = 'Trang ' + (pageIdx + 1) + '/' + pages.length;
      page.appendChild(footer);
      pagesRoot.appendChild(page);
    });
    measureRoot.remove();
  })();
  </script>
</body>
</html>`;
}

async function openWritingWorkbook(lessonId) {
  const win = window.open('', '_blank');
  if (win) {
    win.document.write('<!DOCTYPE html><title>Đang tạo vở tập viết…</title><body style="font-family:sans-serif;padding:40px;color:#555">Đang tạo vở tập viết, vui lòng chờ…</body>');
    win.document.close();
  }
  await ensureLessonLoaded(lessonId);
  const lesson = LESSONS.find(l => l.id === lessonId);
  if (!lesson) {
    if (win) win.document.body.textContent = 'Không tìm thấy bài học.';
    return;
  }
  // Tạo vở tập viết cho MỌI chữ Hán mới trong bài (không chỉ từ đơn). Từ
  // ghép (2+ chữ) không có pinyin/nghĩa tách sẵn theo từng chữ (dữ liệu lưu
  // pinyin theo cả từ, vd "qiānzhèng" cho 签证) — với những chữ CHỈ xuất
  // hiện trong từ ghép, tra pinyin đúng-theo-ngữ-cảnh-từ từ
  // assets/data/char-pinyin.json (tạo sẵn bằng thư viện pinyin chuẩn, tách
  // theo từng từ vựng thật chứ không đoán mò), và ghi rõ nghĩa kèm từ gốc
  // (vd "(trong 专业: chuyên ngành)") thay vì bịa nghĩa riêng cho 1 chữ.
  const vocab = lesson.vocab || [];
  const standaloneMap = {};
  vocab.forEach(v => {
    const hzChars = [...v.hanzi].filter(isHanziChar);
    if (hzChars.length === 1) standaloneMap[hzChars[0]] = v;
  });

  let charPinyinMap = {};
  try {
    const inSubfolder = /\/(hsk1|hsk2|hsk3|hsk4|hsk4-2)\//.test(window.location.pathname);
    charPinyinMap = await fetchJson(`${inSubfolder ? '../' : ''}assets/data/char-pinyin.json`);
  } catch (e) {
    console.warn('Không tải được char-pinyin.json:', e);
  }

  const seen = new Set();
  const entries = [];
  vocab.forEach(v => {
    const hzChars = [...v.hanzi].filter(isHanziChar);
    hzChars.forEach(ch => {
      if (seen.has(ch)) return;
      seen.add(ch);
      if (standaloneMap[ch]) {
        const sv = standaloneMap[ch];
        entries.push({ hanzi: ch, pinyin: sv.pinyin, vn: sv.vn, contextWord: null });
      } else {
        entries.push({
          hanzi: ch,
          pinyin: charPinyinMap[ch] || '',
          vn: null,
          contextWord: v.hanzi,
          contextVn: v.vn,
        });
      }
    });
  });

  const chars = entries.map(e => e.hanzi);
  const strokeData = {};
  await Promise.all(chars.map(async ch => {
    try {
      strokeData[ch] = await HanziWriter.loadCharacterData(ch);
    } catch (e) {
      strokeData[ch] = null;
    }
  }));
  const html = wbBuildPageHtml(APP_CONFIG.level, lesson, entries, strokeData);
  if (win && !win.closed) {
    win.document.open();
    win.document.write(html);
    win.document.close();
  }
}

/* ===== New-word meaning popup (click a highlighted word in bài khóa) ===== */
let currentWordVocab = null;
function openWordModal(v) {
  currentWordVocab = v;
  document.getElementById('wordHanzi').textContent = v.hanzi;
  document.getElementById('wordPinyin').textContent = v.pinyin || '';
  document.getElementById('wordPos').textContent = v.pos || '';
  document.getElementById('wordVn').textContent = v.vn || '';
  document.getElementById('wordPronounce').hidden = !canPronounce(v);
  let glyphEl = document.getElementById('wordGlyphs');
  if (!glyphEl) { glyphEl = document.createElement('div'); glyphEl.id = 'wordGlyphs'; glyphEl.className = 'glyphs'; document.querySelector('#wordModal .word-examples-title').before(glyphEl); }
  fillGlyphs(glyphEl, hanziOf(v), true);
  const exEl = document.getElementById('wordExamples');
  exEl.innerHTML = v.examples && v.examples.length ? v.examples.map(exampleRowHtml).join('') : '<div class="empty-state">Chưa có ví dụ.</div>';
  attachVocabRowEvents(exEl);
  document.getElementById('wordModal').classList.add('show');
}
function closeWordModal() {
  document.getElementById('wordModal').classList.remove('show');
}

/* ===== Init / event wiring ===== */
function closeMobileSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebarBackdrop').classList.remove('show');
}

document.addEventListener('DOMContentLoaded', async () => {
  document.title = APP_CONFIG.pageTitle;
  document.querySelector('.brand-badge').textContent = APP_CONFIG.badgeLabel || APP_CONFIG.level;

  setupLevelPicker();

  document.getElementById('menuToggle').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
    document.getElementById('sidebar').classList.toggle('collapsed');
    document.getElementById('sidebarBackdrop').classList.toggle('show');
  });
  document.getElementById('sidebarBackdrop').addEventListener('click', closeMobileSidebar);

  document.getElementById('fcClose').addEventListener('click', () => closeFlashcardModal());
  setupFlashcardSwipe();
  document.getElementById('fcFlip').addEventListener('click', () => {
    document.getElementById('flashcard').classList.toggle('flipped');
  });
  document.getElementById('fcSpeak').innerHTML = `${SPEAKER_ICON_SVG} Phát âm`;
  document.getElementById('fcSpeak').addEventListener('click', () => {
    if (fcIndex < fcDeck.length) speak(fcDeck[fcIndex].hanzi);
  });
  document.getElementById('fcPronounce').innerHTML = `${MIC_ICON_SVG} Luyện đọc`;
  document.getElementById('fcPronounce').addEventListener('click', () => {
    if (fcIndex < fcDeck.length && canPronounce(fcDeck[fcIndex])) openPronounceModal(fcDeck[fcIndex]);
  });
  document.getElementById('fcWrong').addEventListener('click', () => fcNext(false));
  document.getElementById('fcCorrect').addEventListener('click', () => fcNext(true));
  document.getElementById('fcPrev').addEventListener('click', fcPrev);

  document.getElementById('strokeClose').addEventListener('click', closeStrokeModal);
  document.getElementById('strokeAnimateBtn').addEventListener('click', strokeAnimate);
  document.getElementById('strokeQuizBtn').addEventListener('click', strokeQuiz);

  document.getElementById('wordClose').addEventListener('click', closeWordModal);
  document.getElementById('wordSpeak').addEventListener('click', () => {
    const h = document.getElementById('wordHanzi').textContent;
    if (h) speak(h);
  });
  document.getElementById('wordPronounce').addEventListener('click', () => { if (currentWordVocab) openPronounceModal(currentWordVocab); });
  document.getElementById('wordWriteBtn').addEventListener('click', () => {
    if (!currentWordVocab) return;
    closeWordModal();
    openStrokeModal(currentWordVocab);
  });

  if ('speechSynthesis' in window) {
    window.speechSynthesis.onvoiceschanged = () => {};
  }

  ensureAiChatWidget();

  // Phần phụ thuộc dữ liệu (manifest bài học, knownMap) tải/chờ riêng, KHÔNG
  // chặn phần gắn sự kiện UI phía trên — nếu không, mọi nút bấm (menu, tìm
  // kiếm, flashcard...) sẽ bị treo chờ chung cho tới khi tải xong/đồng bộ
  // xong, có thể mất vài giây nếu mạng chậm.
  await loadManifest();
  document.querySelector('.sidebar-label').textContent = `${LESSONS.length} Bài học`;

  // knownMap được đọc một lần lúc script nạp (đầu file), có thể là dữ liệu
  // CŨ nếu đã đăng nhập và Firestore có bản mới hơn (đang đọc bất đồng bộ ở
  // firebase-sync.js). Đợi "ready" (xem ghi chú tương tự trong profile.js)
  // rồi đọc lại trước khi dựng sidebar/route lần đầu, tránh hiện sai trạng
  // thái đã thuộc/chưa thuộc rồi phải tải lại trang mới đúng (nhấp nháy).
  await new Promise((resolve) => {
    if (window.__hskReady) resolve();
    else window.addEventListener('hsk:ready', resolve, { once: true });
  });
  knownMap = loadKnown();

  buildSidebar();
  reloadSrs();
  route();
});
