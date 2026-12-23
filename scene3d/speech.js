/* Khớp chữ với tiếng: đo độ to của băng nghe, tìm quãng nghỉ rồi rải từng âm tiết
   vào phần có tiếng. Từ đó suy ra khẩu hình và chữ đang được đọc. */
const STEP = 0.01;
const HAN = /[㐀-鿿0-9]/;
const DIGIT = ['ling', 'yi', 'er', 'san', 'si', 'wu', 'liu', 'qi', 'ba', 'jiu'];

export async function envelope(url) {
  const data = await fetch(url).then((r) => { if (!r.ok) throw new Error('audio'); return r.arrayBuffer(); });
  const Ctx = window.OfflineAudioContext || window.webkitOfflineAudioContext, ctx = new Ctx(1, 1, 22050);
  const buf = await new Promise((ok, no) => { const p = ctx.decodeAudioData(data, ok, no); if (p) p.catch(no); });
  const x = buf.getChannelData(0), hop = Math.round(buf.sampleRate * STEP), env = new Float32Array(Math.floor(x.length / hop));
  for (let i = 0; i < env.length; i++) { let s = 0; for (let j = 0; j < hop; j++) s += x[i * hop + j] ** 2; env[i] = Math.sqrt(s / hop); }
  const top = [...env].sort((a, b) => b - a)[Math.floor(env.length * 0.03)] || 1;
  return env.map((v, i) => Math.min(1, ((env[i - 1] || v) + v * 2 + (env[i + 1] || v)) / 4 / top));
}

export async function pinyinTable(url) {
  const map = new Map();
  Object.entries(await fetch(url).then((r) => r.json())).forEach(([s, tones]) => tones.forEach((cs) => { for (const c of cs) if (!map.has(c)) map.set(c, s); }));
  // Vài chữ nhiều âm hay gặp trong hội thoại.
  Object.entries({ 的: 'de', 了: 'le', 还: 'hai', 都: 'dou', 得: 'de', 地: 'di', 大: 'da', 行: 'xing', 便: 'bian', 着: 'zhe', 说: 'shuo', 吗: 'ma', 吧: 'ba', 呢: 'ne', 这: 'zhe', 那: 'na', 车: 'che', 会: 'hui', 会儿: 'hui' }).forEach(([c, s]) => map.set(c, s));
  return map;
}

/* Trả về [{ i (vị trí trong câu), start, end, py }] cho các chữ đọc lên. */
export function placeSyllables(text, start, end, env, read) {
  const units = [], breaks = [];
  [...text].forEach((c, i) => {
    if (HAN.test(c)) units.push({ i, py: /\d/.test(c) ? DIGIT[c] : read.get(c) || 'a', w: /\d/.test(c) ? 1.6 : 1 });
    else if (units.length && breaks[breaks.length - 1] !== units.length) breaks.push(units.length);
  });
  const a = Math.round(start / STEP), b = Math.min(env.length, Math.round(end / STEP)), voiced = [0];
  for (let k = a; k < b; k++) voiced.push(voiced[voiced.length - 1] + (env[k] > 0.07 ? 1 : 0));
  const total = voiced[voiced.length - 1] || 1, gaps = [];
  for (let k = a, s = -1; k <= b; k++) {
    const quiet = k < b && env[k] <= 0.07;
    if (quiet && s < 0) s = k;
    if (!quiet && s >= 0) { if (k - s >= 11 && s > a + 5 && k < b - 5) gaps.push([s, k]); s = -1; }
  }
  const sum = units.reduce((n, u) => n + u.w, 0);
  // Dấu câu thứ m khớp với quãng nghỉ gần thời điểm dự đoán nhất, không đi lùi.
  const marks = [[0, a, a]]; let gi = 0;
  breaks.filter((m) => m < units.length).forEach((m) => {
    const frac = units.slice(0, m).reduce((n, u) => n + u.w, 0) / sum, last = marks[marks.length - 1];
    let best = -1, cost = 0.85;
    for (let g = gi; g < gaps.length; g++) {
      const off = Math.abs(voiced[gaps[g][0] - a] - frac * total) * STEP - (gaps[g][1] - gaps[g][0]) * STEP * 0.7;
      if (off < cost && gaps[g][0] > last[2]) { cost = off; best = g; }
    }
    if (best >= 0) { marks.push([m, gaps[best][0], gaps[best][1]]); gi = best + 1; }
  });
  marks.push([units.length, b, b]);
  const out = [];
  for (let s = 0; s < marks.length - 1; s++) {
    const [u0, , f0] = marks[s], [u1, f1] = marks[s + 1], part = units.slice(u0, u1), w = part.reduce((n, u) => n + u.w, 0);
    const v0 = voiced[f0 - a] || 0, v1 = voiced[f1 - a] ?? total;
    const when = (q) => { const goal = v0 + (v1 - v0) * q; let k = f0; while (k < f1 && voiced[k - a] < goal) k++; return k * STEP; };
    let acc = 0;
    part.forEach((u) => { const t0 = when(acc / w); acc += u.w; out.push({ i: u.i, py: u.py, start: t0, end: Math.max(t0 + 0.05, when(acc / w)) }); });
  }
  return out;
}

const INITIAL = [[/^(b|p|m)/, 'viseme_PP'], [/^f/, 'viseme_FF'], [/^(zh|ch|sh|r)/, 'viseme_CH'], [/^(z|c|s)/, 'viseme_SS'], [/^(j|q|x)/, 'viseme_CH'], [/^(d|t)/, 'viseme_DD'], [/^(n|l)/, 'viseme_nn'], [/^(g|k|h)/, 'viseme_kk']];
const FINAL = [[/^(iao|ao)$/, 'aa', 'O'], [/^(iang|ang|ian|an|ia|a|uan|uang|ua)$/, 'aa', 'aa'], [/^(ai|uai)$/, 'aa', 'E'], [/^(ei|ui|uei)$/, 'E', 'I'], [/^(ou|iu)$/, 'O', 'U'], [/^(ong|iong|uo|o)$/, 'O', 'O'], [/^(ie|ve|ue|e|en|eng|er|un)$/, 'E', 'E'], [/^(u|v)$/, 'U', 'U'], [/^(i|in|ing)$/, 'I', 'I']];

/* Khẩu hình tại vị trí u (0..1) của một âm tiết, độ mở theo độ to thật của tiếng. */
export function mouthOf(py, u, loud) {
  const ini = INITIAL.find(([r]) => r.test(py)), fin = py.replace(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])/, '') || 'e';
  const buzz = /^(zh|ch|sh|r|z|c|s)i$/.test(py), f = FINAL.find(([r]) => r.test(fin)) || [0, 'E', 'E'], k = 0.25 + loud * 0.6, out = {};
  if (ini && u < 0.3) { out[ini[1]] = ini[1] === 'viseme_PP' ? 0.95 : 0.65; return out; }
  if (buzz) { out.viseme_SS = 0.55; out.viseme_I = 0.25 * k; return out; }
  const v = Math.min(1, Math.max(0, (u - 0.5) / 0.35)), scale = { aa: 0.78, O: 0.85, E: 0.8, I: 0.7, U: 0.9 };
  out[`viseme_${f[1]}`] = (1 - v) * k * scale[f[1]];
  out[`viseme_${f[2]}`] = (out[`viseme_${f[2]}`] || 0) + v * k * scale[f[2]];
  out.jawOpen = loud * ({ aa: 0.3, O: 0.2, E: 0.22, I: 0.1, U: 0.05 }[f[1]] * (1 - v) + { aa: 0.3, O: 0.2, E: 0.2, I: 0.1, U: 0.05 }[f[2]] * v);
  return out;
}
