/* Giọng thu sẵn của từng nhân vật (nam ra nam, nữ ra nữ trên mọi máy). Mỗi người một tệp .bin gồm các
   đoạn mp3 ngắn nối nhau; index.json ghi vị trí từng đoạn. Đoạn nào cần đọc mới giải mã. */
const DIR = new URL('../assets/games/voice/', import.meta.url).href;
const HAN = /[㐀-鿿]/;

export class TownVoice {
  constructor(dir = '') { this.dir = DIR + dir; this.bin = {}; this.clips = new Map(); this.index = {}; }
  /* Thiếu giọng của ai thì người đó dùng giọng của máy, game vẫn chạy. */
  async load(ids, ver = '') {
    this.ver = ver;
    try { this.index = await fetch(`${this.dir}index.json${ver}`).then((r) => { if (!r.ok) throw new Error('voice'); return r.json(); }); } catch (e) { return; }
    await Promise.all(ids.map((id) => this.file(id, '')));
  }
  file(id, suffix) {
    const k = id + suffix; if (!this.index[id]) return Promise.resolve(null);
    if (!this.bin[k]) this.bin[k] = fetch(`${this.dir}${k}.bin${this.ver}`).then((r) => { if (!r.ok) throw new Error('voice'); return r.arrayBuffer(); }).catch(() => { delete this.bin[k]; return null; });
    return this.bin[k];
  }
  /* Chia câu thành các đoạn đã thu, ưu tiên đoạn dài nhất. Trả về null nếu có chữ chưa thu. */
  plan(id, text) {
    const have = this.index[id] && this.index[id].n; if (!have) return null; const out = []; let gap = 0;
    for (let i = 0; i < text.length;) {
      if (!HAN.test(text[i])) { gap = Math.max(gap, /[。！？…]/.test(text[i]) ? 0.34 : 0.2); i++; continue; }
      let n = 1; while (i + n < text.length && HAN.test(text[i + n])) n++;
      while (n && !have[text.slice(i, i + n)]) n--; if (!n) return null;
      out.push({ key: text.slice(i, i + n), gap: out.length ? Math.max(gap, 0.03) : 0 }); i += n; gap = 0;
    }
    return out.length ? out : null;
  }
  async clip(ctx, id, key, slow) {
    const k = `${id}${slow ? '-slow' : ''}/${key}`; if (this.clips.has(k)) return this.clips.get(k);
    const bin = await this.file(id, slow ? '-slow' : ''); if (!bin) return null;
    const [at, len] = this.index[id][slow ? 's' : 'n'][key];
    const buf = await new Promise((ok, no) => { const p = ctx.decodeAudioData(bin.slice(at, at + len), ok, no); if (p) p.catch(no); });
    const x = buf.getChannelData(0), hop = Math.round(buf.sampleRate / 50), env = new Float32Array(Math.ceil(x.length / hop)); let top = 0.001;
    for (let i = 0; i < env.length; i++) { let s = 0; const e = Math.min(x.length, (i + 1) * hop); for (let j = i * hop; j < e; j++) s += x[j] * x[j]; env[i] = Math.sqrt(s / hop); top = Math.max(top, env[i]); }
    for (let i = 0; i < env.length; i++) env[i] /= top;
    const c = { buf, env }; this.clips.set(k, c); return c;
  }
  /* Chuẩn bị một câu: { len, at(t) → [chữ, vị trí trong âm tiết, độ to], start(), stop() } hoặc null */
  async line(ctx, bus, id, text, slow) {
    const plan = ctx && this.plan(id, text); if (!plan) return null;
    const got = await Promise.all(plan.map((p) => this.clip(ctx, id, p.key, slow))); if (got.some((c) => !c)) return null;
    let t = 0; const seg = plan.map((p, i) => { t += p.gap * (slow ? 1.4 : 1); const s = { t, d: got[i].buf.duration, key: p.key, c: got[i] }; t += s.d; return s; }), src = [];
    return {
      len: t,
      at(q) { const s = seg.find((z) => q >= z.t && q < z.t + z.d); if (!s) return null; const u = ((q - s.t) / s.d) * s.key.length, n = Math.min(s.key.length - 1, Math.floor(u)); return [s.key[n], u - n, s.c.env[Math.floor((q - s.t) * 50)] || 0]; },
      start() { const g = ctx.createGain(); g.gain.value = 1.5; g.connect(bus); this.t0 = ctx.currentTime + 0.02; seg.forEach((s) => { const b = ctx.createBufferSource(); b.buffer = s.c.buf; b.connect(g); b.start(this.t0 + s.t); src.push(b); }); },
      stop() { src.forEach((b) => { try { b.stop(); } catch (e) { /* đã dừng */ } }); },
    };
  }
}
