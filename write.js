/* Gợi nhớ mặt chữ (tranh giải tự) và màn tập viết. Nạp sau app.js, dùng chung các hàm của file đó và srs.js.

   Tập viết có hai kiểu:
   - luyện:    mỗi từ tô theo nét mờ một lượt rồi tự viết lại một lượt
   - kiểm tra: chỉ có pinyin và nghĩa, tự viết từ trí nhớ (phần cuối của phiên ôn tập)
   Lượt tự viết quyết định ngày hỏi viết lần sau, lưu ở hai số cuối của bản ghi trong srs.js. */
const WRITE_CHECK = 5, WRITE_PRACTICE = 10, WRITE_LONGEST = 4;

/* ===== Gợi nhớ: chữ nào có trong Giải tự thì hiện tranh và câu kể ===== */
let glyphFile = null;
function glyphData() {
  if (!glyphFile) {
    glyphFile = fetch('../assets/giai-tu/goi-nho.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
    glyphFile.catch(() => { glyphFile = null; }); // mất mạng thì lần sau thử lại
  }
  return glyphFile;
}
const hanziOf = (v) => [...v.hanzi].filter(isHanziChar);
/* link: bấm vào thì sang trang giải tự của chữ đó */
async function fillGlyphs(el, chars, link) {
  el.innerHTML = '';
  const ask = el.glyphAsk = {};
  let data;
  try { data = await glyphData(); } catch (e) { return; }
  if (el.glyphAsk !== ask) return; // đã sang từ khác
  const tag = link ? 'a' : 'div';
  el.innerHTML = [...new Set(chars)].filter((c) => data[c]).map((c) => `<${tag} class="glyph"${link ? ` href="../giai-tu.html#${encodeURIComponent(c)}"` : ''}>
    <img src="../assets/giai-tu/tranh/${c.codePointAt(0).toString(16)}.svg?v=${data[c][1]}" alt="" width="64" height="56" draggable="false">
    <span><b class="hanzi">${c}</b>${escapeHtml(data[c][0])}</span></${tag}>`).join('');
}

/* ===== Chọn từ để kiểm tra viết: từ đến hạn viết trước, rồi tới từ chưa viết lần nào trong danh sách đưa vào ===== */
const canWrite = (v) => { const n = hanziOf(v).length; return n > 0 && n <= WRITE_LONGEST; };
const writeDueKeys = () => srsKeys((r) => r.e > 0 && r.e <= dayNo() && r.d >= 0);
async function writeWords(keys, max = WRITE_CHECK) {
  const due = writeDueKeys().sort((a, b) => srsGet(a).e - srsGet(b).e);
  const pick = [...new Set([...due, ...keys.filter((k) => !srsGet(k).e)])], out = [];
  for (let i = 0; i < pick.length && out.length < max; i += max) out.push(...(await wordsOf(pick.slice(i, i + max))).filter(canWrite));
  return out.slice(0, max);
}

/* ===== Màn viết ===== */
let writeRun = null;
function writeModal() {
  let m = document.getElementById('writeModal');
  if (m) return m;
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay" id="writeModal">
      <div class="modal stroke-modal write-modal" role="dialog" aria-modal="true" aria-labelledby="wrTitle">
        <div class="flashcard-header"><span id="wrTitle"></span><button type="button" class="icon-btn" id="wrClose" aria-label="Đóng">✕</button></div>
        <div id="wrBody"></div>
      </div>
    </div>`);
  m = document.getElementById('writeModal');
  document.getElementById('wrClose').addEventListener('click', closeWrite);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && writeRun) closeWrite(); });
  return m;
}
/* done(finished): finished là đã đi hết các từ */
function startWriteRun(words, { test = false, done = () => {} } = {}) {
  writeRun = { words, test, done, i: 0, ok: new Set(), missed: new Set() };
  writeModal().classList.add('show');
  lockBodyScroll();
  writeWord();
}
function closeWrite() {
  const run = writeRun;
  if (!run) return;
  writeRun = null;
  document.getElementById('writeModal').classList.remove('show');
  unlockBodyScroll();
  run.done(run.i >= run.words.length);
}

function writeWord() {
  const run = writeRun, body = document.getElementById('wrBody'), v = run.words[run.i];
  document.getElementById('wrTitle').textContent = v ? `${run.test ? 'Kiểm tra viết' : 'Tập viết'} ${run.i + 1}/${run.words.length}` : 'Kết quả';
  if (!v) { writeEnd(body); return; }
  const chars = hanziOf(v);
  body.innerHTML = `
    <div class="wr-ask"><b>${v.pinyin}</b><span>${v.vn}</span>
      <button type="button" class="vspeak" id="wrSay" aria-label="Nghe từ này">${SPEAKER_ICON_SVG}</button></div>
    <div class="wr-cells hanzi" id="wrCells">${chars.map(() => '<i></i>').join('')}</div>
    <div class="wr-stage"><div class="stroke-target" id="wrTarget"></div></div>
    <div class="stroke-feedback" id="wrNote" role="status"></div>
    <div class="glyphs" id="wrGlyph"></div>
    <div class="stroke-controls" id="wrGo"></div>`;
  document.getElementById('wrSay').addEventListener('click', () => speak(v.hanzi));
  writeRound(v, chars, run.test ? 'test' : 'trace');
}

/* Một lượt qua các chữ của từ. trace: có nét mờ để tô, không chấm. test: tự viết, có chấm. again: viết lại sau khi sai, có nét mờ. */
function writeRound(v, chars, mode) {
  const run = writeRun, cells = [...document.getElementById('wrCells').children], target = document.getElementById('wrTarget');
  const note = (text, kind = '') => { const n = document.getElementById('wrNote'); n.textContent = text; n.className = `stroke-feedback ${kind}`; };
  const go = document.getElementById('wrGo'), glyph = document.getElementById('wrGlyph'), free = mode === 'test';
  const live = () => writeRun === run && target.isConnected && run.words[run.i] === v;
  let at = 0, helped = false, misses = 0, strokes = 0, writer = null;
  cells.forEach((c) => { c.textContent = ''; c.className = ''; });

  const next = () => { run.i++; writeWord(); };
  function finish() {
    if (mode === 'trace') { note('Tốt. Giờ tự viết lại, không có nét mờ.', 'ok'); setTimeout(() => { if (live()) writeRound(v, chars, 'test'); }, 1100); return; }
    const good = !helped && misses <= Math.ceil(strokes / 3);
    if (free) {
      (good ? run.ok : run.missed).add(v.key);
      srsWrite(v.key, good);
    }
    note(!free ? 'Xong, chữ này sẽ được hỏi lại vào ngày mai.' : good ? (misses ? 'Đúng rồi!' : 'Hoàn hảo!') : 'Chưa nhớ hẳn, ngày mai web sẽ hỏi lại.', good ? 'ok' : 'warn');
    fillGlyphs(glyph, chars);
    const last = run.i === run.words.length - 1;
    go.innerHTML = `${free && !good ? '<button type="button" class="btn btn-ghost" id="wrAgain">Viết lại theo mẫu</button>' : ''}<button type="button" class="btn btn-primary" id="wrNext">${last ? 'Xem kết quả' : 'Từ tiếp theo'}</button>`;
    document.getElementById('wrNext').addEventListener('click', next);
    const again = document.getElementById('wrAgain');
    if (again) again.addEventListener('click', () => writeRound(v, chars, 'again'));
    document.getElementById('wrNext').focus({ preventScroll: true });
  }
  function ask() {
    const several = chars.length > 1 ? ` chữ thứ ${at + 1}` : '';
    note(free ? `Tự viết${several} từ trí nhớ` : `Tô theo nét mờ${several}`);
    writer.quiz({
      leniency: 1.15,
      showHintAfterMisses: 3,
      onMistake: (d) => { misses++; if (d.mistakesOnStroke >= 3) helped = true; note(`Chưa đúng, thử lại nét ${d.strokeNum + 1}`, 'warn'); },
      onCorrectStroke: (d) => { strokes++; if (d.strokesRemaining) note(`Đúng, còn ${d.strokesRemaining} nét`, 'ok'); },
      onComplete: () => {
        cells[at].textContent = chars[at]; cells[at].className = 'done';
        setTimeout(() => { if (!live()) return; if (++at < chars.length) load(); else finish(); }, 450);
      },
    });
  }
  function load() {
    cells.forEach((c, i) => c.classList.toggle('now', i === at));
    target.innerHTML = '';
    fillGlyphs(glyph, free ? [] : [chars[at]]); // lúc tự viết thì giấu, kẻo lộ chữ
    note('Đang tải chữ…');
    const size = target.clientWidth;
    writer = HanziWriter.create(target, chars[at], {
      width: size, height: size, padding: 14, showCharacter: false, showOutline: !free,
      strokeColor: '#2a2520', outlineColor: '#e4d9c8', drawingWidth: 26, strokeAnimationSpeed: 1.6, delayBetweenStrokes: 140,
      onLoadCharDataSuccess: () => { if (live()) ask(); },
      onLoadCharDataError: () => { if (live()) note('Không tải được nét chữ. Kiểm tra mạng, hoặc bỏ qua từ này.', 'warn'); },
    });
  }
  go.innerHTML = `<button type="button" class="btn btn-ghost" id="wrShow">Xem mẫu</button><button type="button" class="btn btn-ghost" id="wrSkip">${free ? 'Không nhớ' : 'Bỏ qua'}</button>`;
  document.getElementById('wrShow').addEventListener('click', async (e) => {
    const btn = e.currentTarget, w = writer;
    btn.disabled = true; helped = true; w.cancelQuiz();
    note(`Xem kỹ rồi viết lại${chars.length > 1 ? ` chữ thứ ${at + 1}` : ''}`);
    try { await w.animateCharacter(); await sleep(500); await w.hideCharacter(); } catch (err) { /* chữ chưa tải được */ }
    btn.disabled = false;
    if (live() && w === writer && btn.isConnected && w._character) ask();
  });
  document.getElementById('wrSkip').addEventListener('click', () => {
    if (!free) { next(); return; }
    run.missed.add(v.key); srsWrite(v.key, false);
    writeRound(v, chars, 'again');
  });
  load();
}

function writeEnd(body) {
  const run = writeRun, right = run.words.filter((v) => run.ok.has(v.key)).length;
  const asked = run.words.filter((v) => run.ok.has(v.key) || run.missed.has(v.key));
  body.innerHTML = `
    <h2 class="wr-sum">${asked.length ? `Viết đúng ${right}/${asked.length} từ` : 'Chưa viết từ nào'}</h2>
    <p class="wr-tip">${!asked.length ? 'Lần sau thử tô theo nét mờ trước nhé.' : right === asked.length ? 'Web sẽ hỏi viết lại sau vài ngày, càng nhớ lâu càng hỏi thưa.' : 'Từ chưa nhớ sẽ được hỏi viết lại vào ngày mai.'}</p>
    <ul class="wr-list">${asked.map((v) => `<li class="${run.ok.has(v.key) ? 'ok' : ''}"><b class="hanzi">${v.hanzi}</b><span>${v.vn}</span><i>${run.ok.has(v.key) ? 'Đúng' : 'Viết lại'}</i></li>`).join('')}</ul>
    <div class="stroke-controls"><button type="button" class="btn btn-primary" id="wrDone">Xong</button></div>`;
  document.getElementById('wrDone').addEventListener('click', closeWrite);
}
