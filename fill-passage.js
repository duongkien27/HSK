/* Luyện dạng bài "Chọn câu điền vào đoạn văn" của phần Đọc đề HSK4 (câu 58–64), mở từ trang Thi thử.
   Nạp sau grammar-quiz.js ở các trang HSK4, dùng chung readJson/writeJson của srs.js.

   Đoạn văn tự soạn ở data/fill-passage.json, mỗi bài học một đoạn: t là đoạn văn có "_" ở chỗ trống,
   s là các câu theo đúng thứ tự, w là lý do của từng câu, vn là bản dịch.
   Thêm các đoạn lấy từ bài văn mẫu (essays.json, trường f), mã "e" + số đề.
   Kết quả lưu ở hskN_fill_v1: { số bài: "đúng,tổng,lúc,số lần làm" }, giữ lần làm mới nhất,
   đồng bộ như lịch ôn (xem firebase-sync.js). */
const FILL_KEY = KNOWN_KEY.replace('known', 'fill');
let fillData = null;
function loadFill() {
  if (!fillData) fillData = fetchJson(`${APP_CONFIG.dataDir}fill-passage.json`).catch((e) => { fillData = null; throw e; });
  return fillData;
}
async function loadEssayFill() {
  return (await loadEssays()).filter((x) => x.f).map((x) => {
    const lines = x.s.map((s) => s[0]);
    x.f.forEach(([i, part]) => { lines[i] = lines[i].replace(part, '_'); });
    return { id: `e${x.id}`, title: x.vn, t: lines.map((s, i) => (i && x.s[i][3] ? '\n' : '') + s).join(''), s: x.f.map((f) => f[1]), w: x.f.map((f) => f[2]), vn: x.s.map((s) => s[2]).join(' ') };
  });
}
const fillRec = (map, id) => { const [ok, total, t, tries] = (map[id] || '0,0,0,0').split(',').map(Number); return { ok, total, t, tries }; };
function fillSave(id, ok, total) {
  const map = readJson(FILL_KEY) || {}, r = fillRec(map, id);
  map[id] = [ok, total, Math.max(Math.floor(Date.now() / 1000), r.t + 1), r.tries + 1].join(',');
  writeJson(FILL_KEY, map);
}
/* Đoạn nên làm tiếp: chưa làm trước, rồi tới đoạn còn sai; đúng hết cả thì không có. */
function fillNext(list, after = 0) {
  const map = readJson(FILL_KEY) || {}, turn = [...list.filter((p) => p.id > after), ...list.filter((p) => p.id <= after)];
  return turn.find((p) => !fillRec(map, p.id).tries) || turn.find((p) => { const r = fillRec(map, p.id); return p.id !== after && r.ok < r.total; });
}

async function renderFill(main, id) {
  const gen = routeGen;
  main.innerHTML = '<div class="main-inner"><div class="empty-state">Đang tải bài luyện…</div></div>';
  const fromEssay = /^e\d+$/.test(id || '');
  let list, more = [];
  try { list = await (fromEssay ? loadEssayFill() : loadFill()); if (!id) more = await loadEssayFill().catch(() => []); } catch (e) { if (gen === routeGen) main.querySelector('.empty-state').textContent = 'Không tải được bài luyện. Kiểm tra mạng rồi mở lại trang này.'; return; }
  if (gen !== routeGen) return;
  const p = list.find((x) => String(x.id) === id);
  if (p) fillPassage(main, list, p); else if (fromEssay) location.replace('#/mock-exam/fill'); else fillList(main, list, more);
}

function fillList(main, own, more) {
  const list = [...own, ...more], map = readJson(FILL_KEY) || {}, next = fillNext(own) || fillNext(more), done = list.filter((p) => fillRec(map, p.id).tries).length;
  const status = (p) => {
    const r = fillRec(map, p.id);
    if (!r.tries) return `<span>${p.s.length} chỗ trống</span>`;
    return r.ok === r.total ? `<span class="ok">${CHECK_ICON_SVG} Đúng cả ${r.total}</span>` : `<span class="bad">Đúng ${r.ok}/${r.total}</span>`;
  };
  main.innerHTML = `
    <div class="main-inner td">
      <a class="fp-back" href="#/mock-exam">‹ Thi thử</a>
      <div class="section-title">${EXAM_ICON_SVG} Chọn câu điền vào đoạn văn</div>
      <section class="td-panel">
        <h2>${done ? `Đã làm ${done}/${list.length} đoạn` : 'Dạng bài câu 58–64 phần Đọc'}</h2>
        <p>Đoạn văn bị bỏ trống vài chỗ, các câu cho sẵn mỗi câu dùng đúng một lần. Làm xong web giải thích vì sao câu đó nằm ở đó.</p>
        ${next ? `<a class="td-cta" href="#/mock-exam/fill/${next.id}">${!done ? 'Làm đoạn đầu tiên' : fillRec(map, next.id).tries ? 'Làm lại đoạn còn sai' : 'Làm đoạn tiếp theo'}</a>` : '<b class="fp-all">Bạn đã làm đúng tất cả các đoạn.</b>'}
      </section>
      <details class="fp-tips">
        <summary>Cách làm nhanh dạng này</summary>
        <ul>
          <li>Tìm cặp từ nối: thấy <b class="hanzi">还</b> phía sau thì tìm câu có <b class="hanzi">不但</b>, thấy <b class="hanzi">虽然</b> phía trước thì tìm câu có <b class="hanzi">但是</b> hoặc <b class="hanzi">却</b>.</li>
          <li>Xem <b class="hanzi">他</b>, <b class="hanzi">它们</b>, <b class="hanzi">这</b> đang chỉ ai, chỉ việc gì ở câu trước.</li>
          <li>Nhìn dấu câu: sau dấu hai chấm thường là lời nói hoặc phần giải thích.</li>
          <li>Điền chỗ chắc chắn trước, chỗ khó để cuối rồi đọc lại cả đoạn.</li>
        </ul>
      </details>
      ${[['Theo bài học', own], ['Từ bài văn mẫu', more]].filter(([, l]) => l.length).map(([name, l]) => `
        <h2 class="es-group">${name}</h2>
        <ol class="fp-list">
          ${l.map((p) => `<li><a href="#/mock-exam/fill/${p.id}"><i>${String(p.id).replace('e', '')}</i><b>${esc(p.title)}</b>${status(p)}</a></li>`).join('')}
        </ol>`).join('')}
    </div>`;
}

function fillPassage(main, list, p) {
  const n = p.s.length, order = p.s.map((_, i) => i), parts = p.t.split('_').map(esc);
  do shuffle(order); while (order.every((v, i) => v === i)); // đừng để A, B, C đúng luôn thứ tự
  const letter = (i) => 'ABCD'[order.indexOf(i)];
  const put = Array(n).fill(null); // put[chỗ trống] = câu đang nằm ở đó
  let at = 0;
  main.innerHTML = `
    <div class="main-inner td">
      <a class="fp-back" href="#/mock-exam/fill">‹ Các đoạn văn</a>
      <section class="td-panel fp">
        <div class="td-count">${p.id[0] === 'e' ? `Bài văn mẫu ${p.id.slice(1)}` : `Bài ${p.id}`}</div>
        <h2>${p.title}</h2>
        <p class="fp-text hanzi" lang="zh-CN"></p>
        <div class="fp-work picking"></div>
      </section>
    </div>`;
  const text = main.querySelector('.fp-text'), work = main.querySelector('.fp-work');
  const paintText = (inner) => { text.innerHTML = parts.map((s, i) => s + (i < n ? inner(i) : '')).join(''); };

  const paint = (focus) => {
    // span chứ không phải button: button không xuống dòng được giữa câu và đẩy dấu câu xuống đầu dòng.
    paintText((i) => `<span role="button" tabindex="0" class="fp-gap${i === at ? ' on' : ''}${put[i] === null ? '' : ' has'}" data-gap="${i}" aria-label="Chỗ trống ${i + 1}${put[i] === null ? '' : `: ${p.s[put[i]]}, bấm để bỏ ra`}"><b>${i + 1}</b>${put[i] === null ? '' : esc(p.s[put[i]])}</span>`);
    const full = !put.includes(null);
    work.innerHTML = `
      <p class="fp-hint">${full ? 'Đọc lại cả đoạn, muốn đổi thì bấm vào câu đã điền.' : `Chọn câu cho chỗ trống <b>${at + 1}</b>`}</p>
      <div class="fp-opts">${order.map((s, k) => `<button type="button" data-s="${s}"${put.includes(s) ? ' disabled' : ''}><b>${'ABCD'[k]}</b><span class="hanzi" lang="zh-CN">${esc(p.s[s])}</span></button>`).join('')}</div>
      <button type="button" class="td-cta" id="fpCheck"${full ? '' : ' disabled'}>Kiểm tra</button>`;
    if (!focus) return;
    (full ? work.querySelector('#fpCheck') : work.querySelector('[data-s]:not(:disabled)')).focus({ preventScroll: true });
    // Trên điện thoại khay câu dính ở đáy màn hình: kéo chỗ trống đang chọn ra khỏi phía sau khay.
    const on = text.querySelector('.on'), box = main.getBoundingClientRect();
    if (!on) return;
    const r = on.getBoundingClientRect(), low = Math.min(work.getBoundingClientRect().top, box.bottom) - 16;
    if (r.bottom > low) main.scrollBy({ top: r.bottom - low }); else if (r.top < box.top + 12) main.scrollBy({ top: r.top - box.top - 12 });
  };
  const open = (e) => {
    const gap = e.target.closest('[data-gap]');
    if (!gap) return;
    e.preventDefault();
    at = Number(gap.dataset.gap);
    put[at] = null;
    paint(true);
  };
  text.addEventListener('click', open);
  text.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') open(e); });
  work.addEventListener('click', (e) => {
    const opt = e.target.closest('[data-s]');
    if (opt) {
      if (put[at] !== null) return;
      put[at] = Number(opt.dataset.s);
      const free = [...put.keys()].map((k) => (at + 1 + k) % n).find((k) => put[k] === null);
      at = free === undefined ? -1 : free;
      paint(true);
    } else if (e.target.closest('#fpCheck')) check();
    else if (e.target.closest('#fpAgain')) fillPassage(main, list, p);
    else if (e.target.closest('[data-speak]')) speak(p.t.split('_').map((s, i) => s + (p.s[i] || '')).join(''));
  });

  const check = () => {
    const right = put.filter((s, i) => s === i).length, all = right === n;
    fillSave(p.id, right, n);
    const next = fillNext(list, p.id);
    paintText((i) => `<mark class="fp-gap ${put[i] === i ? 'ok' : 'bad'}"><b>${i + 1}</b>${esc(p.s[i])}</mark>`);
    work.classList.remove('picking');
    work.innerHTML = `
      <div class="fp-result${all ? ' ok' : ''}" role="status">
        <strong>${all ? `Đúng cả ${n} chỗ` : `Đúng ${right}/${n} chỗ`}</strong>
        <button type="button" class="quiz-prompt-speak" data-speak aria-label="Nghe cả đoạn">${SPEAKER_ICON_SVG}</button>
      </div>
      <ol class="fp-why">
        ${p.s.map((s, i) => `
          <li class="${put[i] === i ? 'ok' : 'bad'}"><b>${i + 1}</b><div>
            <p class="hanzi" lang="zh-CN">${letter(i)}. ${esc(s)}</p>
            ${put[i] === i ? '' : `<p class="fp-yours">Bạn chọn ${letter(put[i])}. <span class="hanzi" lang="zh-CN">${esc(p.s[put[i]])}</span></p>`}
            <p>${esc(p.w[i])}</p>
          </div></li>`).join('')}
      </ol>
      <details class="fp-vn"><summary>Bản dịch cả đoạn</summary><p>${esc(p.vn)}</p></details>
      <div class="td-row">
        <a class="td-cta" href="#/mock-exam/fill${next ? `/${next.id}` : ''}">${next ? 'Đoạn tiếp theo' : 'Về danh sách'}</a>
        ${window.__hskPlan ? '<a class="td-link" href="../ke-hoach.html">Về kế hoạch</a>' : ''}
        <button type="button" class="td-link" id="fpAgain">Làm lại đoạn này</button>
      </div>`;
    main.scrollTop = 0;
  };
  paint();
}

/* Ô mở bài luyện ở trang Thi thử. */
function fillCardHtml() {
  const done = Object.keys(readJson(FILL_KEY) || {}).length;
  return `
    <section class="gq-start fp-card">
      <p><b>Luyện riêng: chọn câu điền vào đoạn văn</b> ${done ? `Bạn đã làm ${done} đoạn.` : `${LESSONS.length} đoạn văn theo từ vựng từng bài và 40 đoạn từ bài văn mẫu, có giải thích vì sao chọn câu đó.`}</p>
      <a class="td-cta" href="#/mock-exam/fill">${done ? 'Luyện tiếp' : 'Vào luyện'}</a>
    </section>`;
}
window.addEventListener('hsk:cloud-synced', () => { if (location.hash === '#/mock-exam/fill' || location.hash === '#/mock-exam') route(); });
