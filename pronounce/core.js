/* Lõi chấm phát âm: thuần tính toán, không đụng tới DOM hay micro.
   - Tách pinyin thành âm tiết, tính thanh điệu khi ĐỌC (đã biến điệu).
   - Đo cao độ giọng (YIN), cắt âm tiết, rút đặc trưng để nhận thanh điệu. */

const MARKS = {
  ā: 'a1', á: 'a2', ǎ: 'a3', à: 'a4', ē: 'e1', é: 'e2', ě: 'e3', è: 'e4', ī: 'i1', í: 'i2', ǐ: 'i3', ì: 'i4',
  ō: 'o1', ó: 'o2', ǒ: 'o3', ò: 'o4', ū: 'u1', ú: 'u2', ǔ: 'u3', ŭ: 'u3', ù: 'u4', ǖ: 'v1', ǘ: 'v2', ǚ: 'v3', ǜ: 'v4', ü: 'v',
};
const HANZI = /[㐀-鿿]/;

function plain(chunk) {
  const letters = [];
  for (const ch of chunk.toLowerCase()) {
    const m = MARKS[ch] || ch;
    if (/[a-z]/.test(m[0])) letters.push({ c: m[0], tone: Number(m[1]) || 0, raw: ch });
  }
  return letters;
}

/* Trả về [{ py, tone, text }] hoặc null nếu không tách được. `valid` là tập âm
   tiết không dấu hợp lệ; `count` là số âm tiết mong đợi (0 = không biết). */
export function splitPinyin(pinyin, valid, count = 0) {
  const chunks = pinyin.split(/\//)[0].replace(/\([^)]*\)|（[^）]*）/g, '').split(/[^\p{L}]+/u).filter(Boolean).map(plain);
  const all = [];
  let best = null;
  function walk(ci, i, out) {
    if (ci === chunks.length) { all.push(out); return; }
    const L = chunks[ci];
    if (i === L.length) { walk(ci + 1, 0, out); return; }
    for (let n = Math.min(6, L.length - i); n > 0; n--) {
      const part = L.slice(i, i + n), py = part.map((x) => x.c).join('');
      if (part.filter((x) => x.tone).length > 1) continue;
      const er = py.length > 2 && py.endsWith('r') && !valid.has(py) && valid.has(py.slice(0, -1));
      if (!valid.has(py) && !er) continue;
      walk(ci, i + n, [...out, { py: er ? py.slice(0, -1) : py, er, tone: part.reduce((t, x) => x.tone || t, 0), text: part.map((x) => x.raw).join('') }]);
      if (all.length > 60) return;
    }
  }
  walk(0, 0, []);
  // Ưu tiên cách tách đúng số chữ (âm uốn lưỡi "r" tính là chữ 儿).
  for (const s of all) {
    const n = s.length + s.filter((x) => x.er).length;
    if (!best || (count && Math.abs(n - count) < Math.abs(best.n - count))) best = { n, s };
  }
  return best && best.s;
}

/* Thanh điệu lúc đọc: 3+3 → 2+3, 不 và 一 đổi theo âm sau. */
export function spokenTones(syllables, hanzi) {
  const chars = [...hanzi].filter((c) => HANZI.test(c));
  const t = syllables.map((s) => s.tone);
  let ci = 0;
  const own = syllables.map((s) => { const c = chars[ci]; ci += s.er ? 2 : 1; return c; });
  for (let i = 0; i < t.length - 1; i++) {
    const next = syllables[i + 1].tone;
    if (own[i] === '不' && t[i]) t[i] = next === 4 ? 2 : 4;
    else if (own[i] === '一' && t[i] === 1 && next && !/[第十]/.test(own[i - 1] || '') && !/[一二三四五六七八九月号]/.test(own[i + 1] || '')) t[i] = next === 4 ? 2 : 4;
  }
  for (let i = 0; i < t.length - 1; i++) if (t[i] === 3 && syllables[i + 1].tone === 3) t[i] = 2;
  return t;
}

/* ---------- Tín hiệu ---------- */
export const RATE = 16000, HOP = 160; // 10 ms

export function resample(x, from) {
  if (from === RATE) return x;
  const k = from / RATE, out = new Float32Array(Math.floor(x.length / k)), w = Math.max(1, Math.round(k));
  for (let i = 0; i < out.length; i++) {
    const a = Math.floor(i * k); let s = 0, n = 0;
    for (let j = a; j < a + w && j < x.length; j++) { s += x[j]; n++; }
    out[i] = n ? s / n : 0;
  }
  return out;
}

/* Cao độ từng khung 10 ms bằng YIN; 0 = vô thanh. */
export function track(x) {
  const W = 400, LO = Math.floor(RATE / 500), HI = Math.ceil(RATE / 65), n = Math.max(0, Math.floor((x.length - W - HI) / HOP));
  const f0 = new Float32Array(n), rms = new Float32Array(n), d = new Float32Array(HI + 2);
  for (let i = 0; i < n; i++) {
    const o = i * HOP; let e = 0;
    for (let j = 0; j < W; j++) e += x[o + j] * x[o + j];
    rms[i] = Math.sqrt(e / W);
  }
  const top = [...rms].sort((a, b) => b - a)[Math.floor(n * 0.03)] || 0, gate = Math.max(top * 0.06, 0.0015);
  for (let i = 0; i < n; i++) {
    if (rms[i] < gate) continue;
    const o = i * HOP; let run = 0, tau = 0, bestV = 1, bestT = 0;
    for (let t = 1; t <= HI; t++) {
      let s = 0;
      for (let j = 0; j < W; j += 2) { const v = x[o + j] - x[o + j + t]; s += v * v; }
      run += s; d[t] = run ? (s * t) / run : 1;
    }
    for (let t = LO; t <= HI; t++) {
      if (d[t] < bestV) { bestV = d[t]; bestT = t; }
      if (d[t] < 0.16) { while (t + 1 <= HI && d[t + 1] < d[t]) t++; tau = t; break; }
    }
    if (!tau && bestV < 0.32) tau = bestT;
    if (!tau) continue;
    const a = d[tau - 1], b = d[tau], c = tau < HI ? d[tau + 1] : b, den = a - 2 * b + c;
    f0[i] = RATE / (tau + (den > 1e-9 ? (a - c) / (2 * den) : 0));
  }
  // Sửa nhảy quãng tám so với trung vị rồi bỏ điểm lẻ.
  const v = [...f0].filter(Boolean).sort((a, b) => a - b), med = v[v.length >> 1] || 0;
  for (let i = 0; i < n; i++) {
    if (!f0[i]) continue;
    while (f0[i] > med * 1.95 && f0[i] / 2 > 65) f0[i] /= 2;
    if (f0[i] < med * 0.4) f0[i] = 0;
  }
  const out = f0.slice();
  for (let i = 1; i < n - 1; i++) {
    const near = [f0[i - 1], f0[i], f0[i + 1]].filter(Boolean).sort((a, b) => a - b);
    out[i] = f0[i] ? (near.length > 1 ? near[near.length >> 1] : 0) : 0;
  }
  return { f0: out, rms, gate, top, median: med };
}

/* Đoạn có tiếng nói: [đầu, cuối) theo khung, hoặc null. */
export function speechSpan({ f0, rms, gate }) {
  const runs = [];
  for (let i = 0; i < rms.length; i++) {
    if (rms[i] < gate) continue;
    const r = runs[runs.length - 1];
    if (r && i - r[1] < 26) { r[1] = i + 1; if (f0[i]) r[2]++; } else runs.push([i, i + 1, f0[i] ? 1 : 0]);
  }
  runs.sort((a, b) => b[2] - a[2]);
  return runs[0] && runs[0][2] >= 8 ? [runs[0][0], runs[0][1]] : null;
}

/* Cắt đoạn tiếng nói thành n âm tiết: ranh giới ưa chỗ năng lượng thấp/vô
   thanh, độ dài các âm tiết không lệch nhau quá nhiều. */
export function cutSyllables({ f0, rms, top }, [a, b], n) {
  if (n === 1) return [[a, b]];
  const len = b - a, avg = len / (n + 0.25);
  const smooth = (i) => ((rms[i - 1] || 0) + rms[i] + (rms[i + 1] || 0)) / 3 / (top || 1);
  const edge = (i) => smooth(i) * 1.6 + (f0[i] ? 0.35 : 0) + (Math.min(smooth(Math.max(a, i - 6)), smooth(Math.min(b - 1, i + 6))) < smooth(i) ? 0.4 : 0);
  const cost = Array.from({ length: n + 1 }, () => new Float32Array(len + 1).fill(1e9)), from = cost.map(() => new Int32Array(len + 1));
  cost[0][0] = 0;
  for (let k = 1; k <= n; k++) {
    for (let j = k * 6; j <= len; j++) {
      if (k === n && j !== len) continue;
      const e = k === n ? 0 : edge(a + j);
      for (let i = (k - 1) * 6; i <= j - 6; i++) {
        if (cost[k - 1][i] > 1e8) continue;
        const want = k === n ? avg * 1.25 : avg, r = (j - i - want) / want, c = cost[k - 1][i] + e + 1.7 * r * r;
        if (c < cost[k][j]) { cost[k][j] = c; from[k][j] = i; }
      }
    }
  }
  const out = []; let j = len;
  for (let k = n; k > 0; k--) { const i = from[k][j]; out.unshift([a + i, a + j]); j = i; }
  return out;
}

const semi = (f, ref) => 12 * Math.log2(f / ref);
export const POINTS = 8;

/* Đường cao độ (nửa cung so với `ref`) của một âm tiết, lấy trên phần hữu thanh. */
export function contour(tr, [a, b], ref, points = POINTS) {
  const xs = [], ys = [];
  for (let i = a; i < b; i++) if (tr.f0[i]) { xs.push(i); ys.push(semi(tr.f0[i], ref)); }
  if (xs.length < 5) return null;
  // Bỏ 1/10 đầu: giọng còn đang trượt từ phụ âm/âm trước sang.
  const skip = Math.floor(xs.length * 0.1), X = xs.slice(skip), Y = ys.slice(skip), out = [];
  for (let p = 0; p < points; p++) {
    const at = X[0] + (X[X.length - 1] - X[0]) * (p / (points - 1)), w = Math.max(1.5, (X[X.length - 1] - X[0]) / points / 1.5);
    let s = 0, n = 0;
    for (let i = 0; i < X.length; i++) { const k = Math.exp(-(((X[i] - at) / w) ** 2)); s += k * Y[i]; n += k; }
    out.push(s / n);
  }
  return { y: out, from: X[0], to: X[X.length - 1], voiced: xs.length };
}

export function features(c, seg, i, n, avgLen) {
  const m = c.y.reduce((s, v) => s + v, 0) / c.y.length;
  return [...c.y.map((v) => (v - m) / 4), m / 4, (Math.max(...c.y) - Math.min(...c.y)) / 6, (seg[1] - seg[0]) / avgLen - 1, (seg[1] - seg[0]) / 40 - 1,
    n === 1 ? 1 : 0, i === 0 && n > 1 ? 1 : 0, i === n - 1 && n > 1 ? 1 : 0];
}

/* Phân tích cả từ. `ref` là cao độ trung bình của người nói nếu đã biết. */
export function analyse(samples, n, ref = 0) {
  const tr = track(samples), span = speechSpan(tr);
  if (!span) return { error: tr.top < 0.004 ? 'quiet' : 'nospeech' };
  const v = [];
  for (let i = span[0]; i < span[1]; i++) if (tr.f0[i]) v.push(tr.f0[i]);
  v.sort((a, b) => a - b);
  const median = v[v.length >> 1], use = ref || median, segs = cutSyllables(tr, span, n), avg = (span[1] - span[0]) / n;
  return {
    tr, span, median, ref: use,
    syllables: segs.map((seg, i) => { const c = contour(tr, seg, use); return { seg, contour: c, x: c && features(c, seg, i, n, avg) }; }),
  };
}

/* Mạng nhỏ (1 lớp ẩn) học từ băng đọc từ mới của giáo trình. */
export function classify(model, x) {
  const h = model.b1.map((b, j) => Math.tanh(x.reduce((s, v, i) => s + ((v - model.mu[i]) / model.sd[i]) * model.w1[i][j], b)));
  const o = model.b2.map((b, k) => h.reduce((s, v, j) => s + v * model.w2[j][k], b)), top = Math.max(...o), e = o.map((v) => Math.exp(v - top)), sum = e.reduce((s, v) => s + v, 0);
  return e.map((v) => v / sum); // xác suất thanh 1..4
}
