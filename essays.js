/* Bài văn mẫu theo đề, mở từ trang Thi thử của HSK4. Nạp sau grammar-quiz.js (dùng hàm esc).

   Bài tự soạn ở assets/essays.json, hai quyển HSK4 dùng chung. Mỗi bài: g nhóm đề, cn/vn tên đề, d dàn ý ba phần,
   s các câu [chữ Hán, pinyin từng chữ cách nhau bằng dấu cách, nghĩa, 1 nếu xuống dòng], p mẫu câu dùng lại được,
   f (đề 21 trở đi) các vế bỏ trống cho bài điền đoạn văn: [câu thứ mấy, vế câu, lý do], xem fill-passage.js. Soạn ở scripts/essays.
   Chỉ lưu lúc đọc xong vào kế hoạch thi của admin (ke-hoach.js). */
let essayData = null;
const essayShow = { py: false, vn: false }; // giữ lựa chọn khi chuyển sang bài khác
function loadEssays() {
  if (!essayData) essayData = fetchJson('../assets/essays.json').catch((e) => { essayData = null; throw e; });
  return essayData;
}

async function renderEssays(main, id) {
  const gen = routeGen;
  main.innerHTML = '<div class="main-inner"><div class="empty-state">Đang tải bài văn mẫu…</div></div>';
  let list;
  try { list = await loadEssays(); } catch (e) { if (gen === routeGen) main.querySelector('.empty-state').textContent = 'Không tải được bài văn mẫu. Kiểm tra mạng rồi mở lại trang này.'; return; }
  if (gen !== routeGen) return;
  const x = list.find((e) => e.id === Number(id));
  if (x) essayPage(main, list, x); else essayList(main, list);
}

function essayList(main, list) {
  const groups = [...new Set(list.map((x) => x.g))];
  main.innerHTML = `
    <div class="main-inner td">
      <a class="fp-back" href="#/mock-exam">‹ Thi thử</a>
      <div class="section-title">${BOOK_ICON_SVG} Bài văn mẫu</div>
      <p class="page-desc es-desc">${list.length} đề hay gặp khi luyện viết và luyện nói. Mỗi bài có dàn ý, pinyin, bản dịch và mẫu câu để bạn thay chuyện của mình vào.</p>
      ${groups.map((g) => `
        <h2 class="es-group">${g}</h2>
        <ol class="fp-list es-list">
          ${list.filter((x) => x.g === g).map((x) => `<li><a href="#/mock-exam/essay/${x.id}"><i>${x.id}</i><b><span class="hanzi" lang="zh-CN">${esc(x.cn)}</span><small>${esc(x.vn)}</small></b></a></li>`).join('')}
        </ol>`).join('')}
    </div>`;
}

const rubyHtml = (cn, py) => {
  const p = py.split(' ');
  let i = 0;
  return cn.replace(/[\u4e00-\u9fff]/g, (c) => `<ruby>${c}<rt>${p[i++]}</rt></ruby>`);
};

function essayPage(main, list, x) {
  const next = list[list.indexOf(x) + 1];
  main.innerHTML = `
    <div class="main-inner td">
      <a class="fp-back" href="#/mock-exam/essay">‹ Các đề văn</a>
      <section class="td-panel es">
        <h2 class="hanzi" lang="zh-CN">${esc(x.cn)}</h2>
        <p class="es-vn">${esc(x.vn)}</p>
        <ol class="es-plan" aria-label="Dàn ý">${x.d.map((d, i) => `<li><b>${['Mở', 'Thân', 'Kết'][i]}</b>${esc(d)}</li>`).join('')}</ol>
        <div class="es-bar">
          <button type="button" data-show="py">Pinyin</button>
          <button type="button" data-show="vn">Bản dịch</button>
          <button type="button" class="es-play">${SPEAKER_ICON_SVG}<span>Nghe cả bài</span></button>
        </div>
        <div class="es-text" lang="zh-CN"></div>
        <p class="es-hint">Bấm vào một câu để nghe riêng câu đó.</p>
        <h3>Mẫu câu dùng lại được</h3>
        <ul class="es-pat">${x.p.map(([cn, vn]) => `<li><span class="hanzi" lang="zh-CN">${esc(cn)}</span><small>${esc(vn)}</small></li>`).join('')}</ul>
        <div class="td-row">
          ${x.f ? `<a class="td-cta" href="#/mock-exam/fill/e${x.id}">Làm bài điền đoạn văn</a>` : ''}
          ${window.__hskPlan ? '<button type="button" class="td-cta" id="esRead">Đã đọc xong</button>' : ''}
          <a class="${x.f || window.__hskPlan ? 'td-link' : 'td-cta'}" href="#/mock-exam/essay${next ? `/${next.id}` : ''}">${next ? 'Đề tiếp theo' : 'Về danh sách đề'}</a>
        </div>
      </section>
    </div>`;
  const readBtn = main.querySelector('#esRead');
  if (readBtn) readBtn.addEventListener('click', () => {
    readBtn.disabled = true; readBtn.textContent = 'Đang lưu…';
    window.__hskPlan.save({ [`r.${x.id}`]: Date.now() }).then(
      () => { readBtn.outerHTML = '<a class="td-cta" href="../ke-hoach.html">Đã ghi. Về kế hoạch</a>'; },
      (e) => { console.warn('Không ghi được vào kế hoạch:', e); readBtn.disabled = false; readBtn.textContent = 'Chưa lưu được, bấm lại'; });
  });
  const text = main.querySelector('.es-text'), play = main.querySelector('.es-play');
  let run = 0; // tăng lên là lượt đọc cũ tự dừng

  const paint = () => {
    main.querySelectorAll('[data-show]').forEach((b) => b.setAttribute('aria-pressed', essayShow[b.dataset.show]));
    const paras = [];
    x.s.forEach((s, i) => { if (!i || s[3]) paras.push([]); paras[paras.length - 1].push([s, i]); });
    text.className = `es-text${essayShow.py ? ' py' : ''}${essayShow.vn ? ' vn' : ''}`;
    text.innerHTML = paras.map((p) => `<div class="es-para">${p.map(([s, i]) => `<span class="es-s" role="button" tabindex="0" data-i="${i}"><span class="hanzi">${essayShow.py ? rubyHtml(s[0], s[1]) : esc(s[0])}</span>${essayShow.vn ? `<span class="es-tr" lang="vi">${esc(s[2])}</span>` : ''}</span>`).join('')}</div>`).join('');
  };
  const mark = (i) => text.querySelectorAll('.es-s').forEach((s, k) => s.classList.toggle('on', k === i));
  const stop = () => { run++; mark(-1); play.classList.remove('on'); play.lastElementChild.textContent = 'Nghe cả bài'; if ('speechSynthesis' in window) speechSynthesis.cancel(); };
  // Đọc từng câu một: đọc cả bài một lượt thì Chrome tự ngắt sau khoảng 15 giây.
  const read = (from, to) => {
    stop();
    if (!('speechSynthesis' in window)) return;
    const mine = run, voice = pickChineseVoice(speechSynthesis.getVoices());
    const say = (i) => {
      if (mine !== run) return;
      if (i > to || !text.isConnected) { stop(); return; }
      mark(i);
      const u = new SpeechSynthesisUtterance(x.s[i][0]);
      u.lang = 'zh-CN'; u.rate = 0.85; if (voice) u.voice = voice;
      u.onend = () => say(i + 1);
      u.onerror = () => { if (mine === run) stop(); };
      speechSynthesis.speak(u);
    };
    if (to > from) { play.classList.add('on'); play.lastElementChild.textContent = 'Dừng'; }
    say(from);
  };
  const one = (e) => { const s = e.target.closest('.es-s'); if (s) { e.preventDefault(); read(Number(s.dataset.i), Number(s.dataset.i)); } };
  text.addEventListener('click', one);
  text.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') one(e); });
  play.addEventListener('click', () => (play.classList.contains('on') ? stop() : read(0, x.s.length - 1)));
  main.querySelector('.es-bar').addEventListener('click', (e) => {
    const b = e.target.closest('[data-show]');
    if (!b) return;
    essayShow[b.dataset.show] = !essayShow[b.dataset.show];
    const on = [...text.querySelectorAll('.es-s')].findIndex((s) => s.classList.contains('on'));
    paint(); mark(on);
  });
  window.addEventListener('hashchange', stop, { once: true });
  paint();
}

/* Ô mở trang bài văn mẫu ở trang Thi thử. */
const essayCardHtml = () => `
  <section class="gq-start fp-card">
    <p><b>Bài văn mẫu</b> 60 đề hay gặp: kể chuyện, giới thiệu, nêu ý kiến, viết thư. Có dàn ý, pinyin và bản dịch.</p>
    <a class="td-cta" href="#/mock-exam/essay">Xem bài mẫu</a>
  </section>`;
