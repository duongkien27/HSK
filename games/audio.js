/* Âm thanh cho game: vài hiệu ứng mp3 (CC0) + phần còn lại tổng hợp bằng
   WebAudio (nhạc đàn tranh/sáo ngũ cung, trống, chiêng, bước chân, chim...). */
const SFX_DIR = new URL('../assets/games/sfx/', import.meta.url).href;
const FILES = ['coin', 'dash', 'hurt'];
const MUTE_KEY = 'hsk_games_muted_v1';
const MUSIC_KEY = 'hsk_games_music_v1';

const PENTA = [0, 2, 4, 7, 9];
const _ = null;
// Bậc ngũ cung theo từng móc đơn, 16 bậc mỗi ô nhịp đôi. Giai điệu tự viết.
const A = [
  [5, _, 6, 7, 8, _, 7, _, 6, _, 7, 6, 5, _, 3, _],
  [4, _, 5, 6, 5, _, 4, 3, 2, _, _, _, 3, _, 4, _],
  [5, _, 6, 7, 8, _, 10, _, 9, _, 8, 7, 8, _, 6, _],
  [7, _, 6, 5, 4, _, 3, 4, 5, _, _, _, _, _, _, _],
];
const B = [
  [10, _, _, 9, 8, _, 7, _, 8, _, 9, _, 10, _, _, _],
  [9, _, _, 8, 7, _, 6, _, 7, _, 8, _, 6, _, _, _],
  [8, _, 7, 6, 5, _, 6, 7, 8, _, 9, 8, 7, _, 6, _],
  [5, _, 4, 3, 2, _, 3, 4, 5, _, _, _, _, _, _, _],
];
const FORM = [...A, ...A, ...B, ...A];
const BASS = [0, 3, 1, 0, 0, 3, 1, 0, 3, 1, 2, 0, 0, 3, 1, 0];
// Mỗi mùa đổi giọng và nhịp độ.
const MOODS = [
  { root: 62, bpm: 108 }, { root: 64, bpm: 116 }, { root: 59, bpm: 104 }, { root: 57, bpm: 96 },
];

const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
const degree = (root, d) => root + 12 * Math.floor(d / 5) + PENTA[((d % 5) + 5) % 5];

const readFlag = (key) => { try { return localStorage.getItem(key); } catch (e) { return null; } };
const writeFlag = (key, v) => { try { localStorage.setItem(key, v); } catch (e) { /* storage unavailable */ } };

export class GameAudio {
  constructor(ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = ctx || (AC ? new AC() : null);
    this.muted = readFlag(MUTE_KEY) === '1';
    this.musicOn = readFlag(MUSIC_KEY) !== '0';
    this.buffers = {};
    this.plucks = {};
    this.season = 0;
    this.playing = false;
    if (!this.ctx) { this.ready = Promise.resolve(); return; }
    if (!ctx) this.ctx.resume();
    this.build();
    this.ready = Promise.all(FILES.map(async (n) => {
      try {
        const buf = await (await fetch(`${SFX_DIR}${n}.mp3`)).arrayBuffer();
        this.buffers[n] = await this.ctx.decodeAudioData(buf);
      } catch (e) { /* thiếu một tiếng thì bỏ qua */ }
    }));
  }

  build() {
    const c = this.ctx;
    this.master = c.createGain();
    this.master.gain.value = this.muted ? 0 : 1;
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    this.master.connect(comp).connect(c.destination);
    this.fx = c.createGain(); this.fx.gain.value = 0.75; this.fx.connect(this.master);
    this.music = c.createGain(); this.music.gain.value = this.musicOn ? 1 : 0;
    this.duck = c.createGain();
    const level = c.createGain(); level.gain.value = 0.34; // nhạc chỉ làm nền, giọng đọc phải nổi hơn
    this.music.connect(level).connect(this.duck).connect(this.master);

    // Vang nhẹ cho đàn và sáo.
    const len = Math.floor(c.sampleRate * 1.6);
    const ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    const rev = c.createConvolver(); rev.buffer = ir;
    this.wet = c.createGain(); this.wet.gain.value = 0.22;
    this.wet.connect(rev).connect(this.music);

    const n = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const nd = n.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    this.noise = n;
  }

  /* ---- Nhạc cụ ---- */
  pluckBuffer(note) {
    if (this.plucks[note]) return this.plucks[note];
    // Karplus–Strong: dây gảy = vòng trễ + lọc thông thấp.
    const sr = this.ctx.sampleRate, f = midi(note), dur = note < 55 ? 2.2 : 1.7;
    const buf = this.ctx.createBuffer(1, Math.floor(sr * dur), sr);
    const out = buf.getChannelData(0);
    const period = sr / f - 0.5, N = Math.max(2, Math.round(period) - 1);
    const line = new Float32Array(N + 1);
    let prev = 0;
    for (let i = 0; i <= N; i++) { prev = 0.55 * prev + 0.45 * (Math.random() * 2 - 1); line[i] = prev; }
    const pick = Math.max(1, Math.floor(N * 0.18));
    const exc = line.slice();
    for (let i = 0; i <= N; i++) line[i] = exc[i] - 0.8 * exc[(i + pick) % (N + 1)];
    const decay = Math.pow(0.001, 1 / (f * (note < 55 ? 3.2 : 2.4)));
    let p = 0, peak = 0.001;
    for (let i = 0; i < out.length; i++) {
      const a = line[p], b = line[(p + 1) % (N + 1)];
      out[i] = a;
      line[p] = decay * ((a + b) * 0.5);
      p = (p + 1) % (N + 1);
      peak = Math.max(peak, Math.abs(a));
    }
    const tail = Math.floor(sr * 0.15);
    for (let i = 0; i < out.length; i++) out[i] = (out[i] / peak) * Math.min(1, (out.length - i) / tail);
    // Độ dài dây là số nguyên mẫu nên cao độ hơi lệch; bù bằng tốc độ phát.
    this.plucks[note] = { buf, tune: f / (sr / (N + 0.5)) };
    return this.plucks[note];
  }
  pluck(note, when, vol, bus = this.music, bend = 0) {
    const c = this.ctx, s = c.createBufferSource(), g = c.createGain();
    const { buf, tune } = this.pluckBuffer(note);
    s.buffer = buf;
    s.playbackRate.value = tune;
    if (bend) { s.playbackRate.setValueAtTime(tune * Math.pow(2, bend / 12), when); s.playbackRate.linearRampToValueAtTime(tune, when + 0.11); }
    g.gain.value = vol;
    s.connect(g); g.connect(bus);
    if (bus === this.music) g.connect(this.wet);
    s.start(when);
  }
  flute(note, when, dur, vol) {
    const c = this.ctx, g = c.createGain(), f = midi(note);
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(vol, when + 0.07);
    g.gain.setValueAtTime(vol, when + Math.max(0.08, dur - 0.08));
    g.gain.linearRampToValueAtTime(0, when + dur + 0.06);
    const vib = c.createOscillator(), vg = c.createGain();
    vib.frequency.value = 5.2;
    vg.gain.setValueAtTime(0, when); vg.gain.linearRampToValueAtTime(f * 0.009, when + 0.3);
    vib.connect(vg);
    [[1, 1], [2, 0.28], [3, 0.08]].forEach(([h, a]) => {
      const o = c.createOscillator(), og = c.createGain();
      o.frequency.setValueAtTime(f * h * 0.97, when); o.frequency.linearRampToValueAtTime(f * h, when + 0.06);
      vg.connect(o.frequency); og.gain.value = a;
      o.connect(og).connect(g); o.start(when); o.stop(when + dur + 0.1);
    });
    this.hiss(when, dur, f * 2, 1.2, vol * 0.12, g);
    vib.start(when); vib.stop(when + dur + 0.1);
    g.connect(this.music); g.connect(this.wet);
  }
  // Tiếng ồn qua bộ lọc, nền tảng của trống con, bước chân, gỗ vỡ, gió...
  hiss(when, dur, freq, q, vol, bus = this.fx, type = 'bandpass', freqEnd = 0) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; s.loop = true;
    f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(freq, when);
    if (freqEnd) f.frequency.exponentialRampToValueAtTime(freqEnd, when + dur);
    g.gain.setValueAtTime(vol, when);
    g.gain.exponentialRampToValueAtTime(0.0008, when + dur);
    s.connect(f).connect(g).connect(bus);
    s.start(when, Math.random() * 0.8); s.stop(when + dur + 0.02);
  }
  tone(when, f0, f1, dur, vol, type = 'sine', bus = this.fx) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, when); o.frequency.exponentialRampToValueAtTime(f1, when + dur);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(vol, when + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0008, when + dur);
    o.connect(g).connect(bus); o.start(when); o.stop(when + dur + 0.02);
  }
  drum(when, vol, bus = this.fx) { this.tone(when, 150, 58, 0.34, vol, 'sine', bus); this.hiss(when, 0.06, 900, 0.7, vol * 0.4, bus, 'lowpass'); }
  block(when, pitch, vol, bus = this.fx) { this.tone(when, pitch, pitch * 0.92, 0.07, vol, 'triangle', bus); }
  gong(when, vol) {
    [1, 1.48, 2.03, 2.71, 3.56, 4.24].forEach((r, i) => this.tone(when, 132 * r * 1.02, 132 * r, 2.6 / (1 + i * 0.35), vol / (1 + i * 0.9)));
    this.hiss(when, 0.5, 2600, 0.6, vol * 0.18);
  }

  /* ---- Hiệu ứng ---- */
  play(name, o = {}) {
    if (!this.ctx) return;
    const t = o.when === undefined ? this.ctx.currentTime : o.when;
    const v = o.vol === undefined ? 1 : o.vol;
    if (this.buffers[name]) {
      const s = this.ctx.createBufferSource(), g = this.ctx.createGain();
      s.buffer = this.buffers[name]; s.playbackRate.value = o.rate || 1; g.gain.value = v * 0.5;
      s.connect(g).connect(this.fx); s.start(t);
      return;
    }
    const root = MOODS[this.season].root;
    switch (name) {
      case 'step':
        this.hiss(t, 0.07, 520 + Math.random() * 260, 0.9, 0.34 * v);
        this.tone(t, 125, 70, 0.07, 0.2 * v);
        break;
      case 'jump': this.hiss(t, 0.42, 500, 1.1, 0.3 * v, this.fx, 'bandpass', 2600); break;
      case 'land': this.tone(t, 120, 48, 0.18, 0.5 * v); this.hiss(t, 0.14, 700, 0.6, 0.35 * v, this.fx, 'lowpass'); break;
      case 'door':
        this.tone(t, 92, 138, 0.36, 0.13 * v, 'sawtooth');
        this.tone(t + 0.03, 233, 310, 0.26, 0.035 * v, 'sawtooth');
        this.hiss(t, 0.35, 380, 3, 0.35 * v);
        this.tone(t + 0.33, 105, 60, 0.18, 0.4 * v);
        break;
      case 'crash':
        this.tone(t, 170, 42, 0.32, 0.55 * v);
        this.hiss(t, 0.24, 1700, 0.5, 0.45 * v);
        [0.04, 0.09, 0.15, 0.24, 0.33].forEach((d) => { this.tone(t + d, 280 + Math.random() * 520, 170, 0.07, 0.3 * v, 'triangle'); this.hiss(t + d, 0.05, 1200 + Math.random() * 1500, 2, 0.3 * v); });
        break;
      case 'right':
        [0, 1, 2, 4].forEach((d, i) => this.pluck(degree(root + 12, 5 + d + (o.step || 0)), t + i * 0.055, 0.4 * v, this.fx));
        break;
      case 'count': this.block(t, 820, 0.7 * v); this.drum(t, 0.55 * v); break;
      case 'go': this.drum(t, 0.6 * v); this.gong(t, 0.2 * v); break;
      case 'gong': this.gong(t, 0.2 * v); break;
      case 'win':
        this.gong(t, 0.18 * v);
        for (let i = 0; i < 16; i++) this.pluck(degree(root, i), t + 0.15 + i * 0.05, 0.4 * v, this.fx);
        // Pháo mừng
        for (let i = 0; i < 46; i++) { const d = 0.9 + Math.random() * 1.8; this.hiss(t + d, 0.05, 1300 + Math.random() * 2600, 0.8, (0.2 + Math.random() * 0.45) * v); }
        [0.9, 1.2, 1.5, 1.65, 1.8, 2.1].forEach((d) => this.drum(t + d, 0.6 * v));
        break;
      case 'lose':
        [7, 5, 4, 2, 0].forEach((d, i) => this.pluck(degree(root, d), t + 0.35 + i * 0.2, 0.5 * v, this.fx, -0.6));
        this.drum(t + 0.3, 0.6 * v);
        break;
      case 'shoot':
        this.pluck(43, t, 0.7 * v, this.fx, 3); this.tone(t, 320, 90, 0.12, 0.35 * v, 'triangle');
        this.hiss(t + 0.02, 0.3, 2400, 1.2, 0.4 * v, this.fx, 'bandpass', 900);
        break;
      case 'hitkite': this.hiss(t, 0.09, 2600, 0.6, 0.7 * v); this.tone(t, 240, 120, 0.1, 0.4 * v, 'triangle'); this.hiss(t + 0.05, 0.3, 3400, 1.5, 0.2 * v); break;
      case 'flutter': for (let i = 0; i < 7; i++) this.hiss(t + i * 0.075, 0.06, 900 + Math.random() * 500, 1, 0.16 * v); break;
      case 'tick': this.block(t, 1050, 0.3 * v); break;
      case 'float': this.hiss(t, 1.1, 350, 0.9, 0.22 * v, this.fx, 'bandpass', 1500); break;
      case 'splash':
        this.hiss(t, 0.5, 1500, 0.5, 0.6 * v, this.fx, 'bandpass', 420);
        this.tone(t, 190, 62, 0.2, 0.4 * v);
        [0.16, 0.27, 0.42, 0.6].forEach((d) => { const f = 420 + Math.random() * 520; this.tone(t + d, f, f * 1.7, 0.07, 0.1 * v); });
        break;
      case 'firework':
        this.tone(t, 110, 40, 0.4, 0.4 * v); this.hiss(t, 0.35, 700, 0.5, 0.3 * v, this.fx, 'lowpass');
        for (let i = 0; i < 12; i++) this.hiss(t + 0.15 + Math.random() * 0.7, 0.04, 2500 + Math.random() * 2500, 1, 0.1 * v);
        break;
      case 'bird': {
        const f = 2500 + Math.random() * 1500, n = 2 + Math.floor(Math.random() * 4);
        for (let i = 0; i < n; i++) this.tone(t + i * 0.12, f * (1 + Math.random() * 0.15), f * (0.8 + Math.random() * 0.5), 0.09, 0.035 * v);
        break;
      }
      case 'cricket':
        for (let i = 0; i < 7; i++) this.tone(t + i * 0.055, 4300, 4180, 0.035, 0.022 * v);
        break;
      default: break;
    }
  }

  /* ---- Nhạc nền ---- */
  startMusic(when) {
    if (!this.ctx) return;
    this.playing = true;
    this.step = 0;
    this.nextAt = when === undefined ? this.ctx.currentTime + 0.08 : when;
  }
  stopMusic() { this.playing = false; }
  // Gọi mỗi khung hình; lên lịch trước 0,25s để nhạc không khựng khi máy giật.
  pump(until) {
    if (this.ctx && this.ducked) { const t = this.ctx.currentTime, sp = window.speechSynthesis; if (t > this.quiet && !(sp && sp.speaking && t < this.quietMax)) this.setDuck(false); }
    if (!this.ctx || !this.playing) return;
    const horizon = until === undefined ? this.ctx.currentTime + 0.25 : until;
    if (until === undefined && this.nextAt < this.ctx.currentTime - 0.3) this.nextAt = this.ctx.currentTime + 0.05;
    while (this.nextAt < horizon) {
      this.note(this.step, this.nextAt);
      this.nextAt += 30 / MOODS[this.season].bpm;
      this.step = (this.step + 1) % (FORM.length * 16);
    }
  }
  note(step, t) {
    const bar = Math.floor(step / 16), i = step % 16, mood = MOODS[this.season], root = mood.root, eighth = 30 / mood.bpm;
    const d = FORM[bar][i], inB = bar >= 8 && bar < 12, night = this.season === 3;
    if (d !== _) {
      this.pluck(degree(root, d), t, inB ? 0.2 : 0.34, this.music, i % 8 === 4 ? -1 : 0);
      if (i % 8 === 0) this.pluck(degree(root, d - 5), t + 0.012, 0.17);
      if (inB || (night && bar % 2 === 0)) {
        let len = 1; while (i + len < 16 && FORM[bar][i + len] === _) len++;
        this.flute(degree(root + 12, d - 5), t, len * eighth * 0.95, 0.085);
      }
    }
    const b = BASS[bar];
    if (i % 4 === 0) this.pluck(degree(root - 24, b), t, 0.4);
    else if (i % 2 === 0) this.pluck(degree(root - 12, b + (i % 8 === 2 ? 2 : 4)), t, 0.16);
    // Vuốt dây ở cuối câu nhạc.
    if (i === 10 && bar % 4 === 3) for (let k = 0; k < 11; k++) this.pluck(degree(root, k), t + k * 0.045, 0.1 + k * 0.008);
    if (!night) {
      if (i % 8 === 0) this.drum(t, 0.2, this.music);
      if (i % 8 === 6 || (inB && i % 8 === 3)) this.drum(t, 0.1, this.music);
      if (i % 4 === 2) this.block(t, i % 8 === 2 ? 940 : 760, 0.075, this.music);
    } else if (i === 0) this.drum(t, 0.12, this.music);
  }
  // Hạ nhạc suốt lúc máy đang đọc, đọc xong mới cho nhạc lên lại. Câu dài thì hạ lâu theo số chữ.
  voice(text) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, sec = 0.6 + String(text || '').length * 0.3;
    this.quiet = t + sec * 0.8; this.quietMax = t + sec * 2 + 3; this.setDuck(true);
  }
  setDuck(on) {
    if (this.ducked === on) return;
    this.ducked = on; const t = this.ctx.currentTime, g = this.duck.gain;
    g.cancelScheduledValues(t); g.setTargetAtTime(on ? 0.12 : 1, t, on ? 0.05 : 0.5);
  }

  toggleMute() {
    this.muted = !this.muted;
    writeFlag(MUTE_KEY, this.muted ? '1' : '0');
    if (this.ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : 1, this.ctx.currentTime, 0.02);
    return this.muted;
  }
  toggleMusic() {
    this.musicOn = !this.musicOn;
    writeFlag(MUSIC_KEY, this.musicOn ? '1' : '0');
    if (this.ctx) this.music.gain.setTargetAtTime(this.musicOn ? 1 : 0, this.ctx.currentTime, 0.05);
    return this.musicOn;
  }
  pause(v) { if (this.ctx) { if (v) this.ctx.suspend(); else this.ctx.resume(); } }
  dispose() { if (this.ctx) this.ctx.close(); }
}
