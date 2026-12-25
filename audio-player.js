/* Trình phát băng nghe: thay thanh mặc định của trình duyệt cho các thẻ <audio controls>.
   Thẻ <audio> gốc vẫn nằm trong trang nên chép chính tả, hội thoại 3D và bài thi dùng như cũ.
   Tốc độ chỉ giữ trong lần mở trang này. */
(function () {
  const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l10.6-6.8a.8.8 0 0 0 0-1.4L9.2 4.5a.8.8 0 0 0-1.2.7Z"/></svg>';
  const PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4.5" width="4.4" height="15" rx="1.3"/><rect x="13.6" y="4.5" width="4.4" height="15" rx="1.3"/></svg>';
  const BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 4.500v4.500h4.500M4.9 9A8 8 0 1 1 4 12.8"/><text x="12.2" y="16.2" text-anchor="middle" font-size="9" font-weight="800" fill="currentColor" stroke="none">5</text></svg>';
  const RATES = [1, 0.75, 0.5, 1.25];
  let rate = 1;
  const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const rateText = () => `${String(rate).replace('.', ',')}×`;

  function setup(audio) {
    const label = audio.dataset.label || 'Băng nghe', el = document.createElement('div');
    audio.controls = false; audio.hidden = true;
    el.className = 'ap'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', label);
    el.innerHTML = `<button type="button" class="ap-play"></button>
      <div class="ap-mid"><div class="ap-top"><b>${label}</b><span class="ap-time">0:00</span></div>
        <input type="range" min="0" max="100" step="0.1" value="0" disabled aria-label="Vị trí phát, ${label}"></div>
      <button type="button" class="ap-back" aria-label="Lùi 5 giây" title="Lùi 5 giây">${BACK}</button>
      <button type="button" class="ap-rate"></button>`;
    audio.after(el);
    const play = el.querySelector('.ap-play'), time = el.querySelector('.ap-time'), bar = el.querySelector('input'), speed = el.querySelector('.ap-rate');
    let drag = false, failed = false;
    const known = () => Number.isFinite(audio.duration) && audio.duration > 0;
    const paint = () => {
      const on = !audio.paused && !audio.ended, name = `${on ? 'Tạm dừng' : 'Phát'} ${label.toLowerCase()}`;
      if (play.getAttribute('aria-label') !== name) { play.innerHTML = on ? PAUSE : PLAY; play.setAttribute('aria-label', name); }
      el.classList.toggle('on', on); el.classList.toggle('wait', on && audio.readyState < 3);
      bar.disabled = !known();
      if (known()) bar.max = audio.duration;
      if (!drag) bar.value = audio.currentTime;
      const at = Number(bar.value);
      bar.style.setProperty('--p', `${known() ? at / audio.duration * 100 : 0}%`);
      bar.setAttribute('aria-valuetext', clock(at));
      time.textContent = failed ? 'Không tải được, bấm để thử lại' : known() ? `${clock(at)} / ${clock(audio.duration)}` : clock(at);
    };
    const paintRate = () => { speed.textContent = rateText(); speed.setAttribute('aria-label', `Tốc độ ${rateText()}, bấm để đổi`); speed.title = 'Đổi tốc độ'; audio.defaultPlaybackRate = audio.playbackRate = rate; };
    play.addEventListener('click', () => {
      if (!audio.paused) { audio.pause(); return; }
      if (failed) { failed = false; audio.load(); }
      audio.play().catch((e) => { if (e.name !== 'AbortError' && e.name !== 'NotAllowedError') failed = true; paint(); });
    });
    el.querySelector('.ap-back').addEventListener('click', () => { audio.currentTime = Math.max(0, audio.currentTime - 5); paint(); });
    speed.addEventListener('click', () => {
      rate = RATES[(RATES.indexOf(rate) + 1) % RATES.length];
      document.dispatchEvent(new Event('ap:rate'));
    });
    const onRate = () => { if (audio.isConnected) paintRate(); else document.removeEventListener('ap:rate', onRate); };
    document.addEventListener('ap:rate', onRate);
    bar.addEventListener('input', () => { drag = true; paint(); });
    bar.addEventListener('change', () => { drag = false; audio.currentTime = Number(bar.value); paint(); });
    ['play', 'playing', 'pause', 'ended', 'waiting', 'canplay', 'loadedmetadata', 'durationchange', 'timeupdate', 'seeked', 'emptied'].forEach((n) => audio.addEventListener(n, paint));
    audio.addEventListener('error', () => { failed = true; paint(); });
    paintRate(); paint();
  }

  // Mỗi lúc chỉ phát một băng.
  document.addEventListener('play', (e) => {
    document.querySelectorAll('audio').forEach((a) => { if (a !== e.target && !a.paused) a.pause(); });
  }, true);

  window.setupAudio = (root) => root.querySelectorAll('audio[controls]').forEach(setup);
})();
