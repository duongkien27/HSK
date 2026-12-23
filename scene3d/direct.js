/* Đạo diễn: đọc lời thoại rồi suy ra cử chỉ, ánh mắt và góc máy cho từng câu.
   Kết quả là các mốc { on: vị trí chữ, who, L, R, eye, nod, shake, shot… } giống kịch bản viết tay. */
const NUM = { 一: 'one', 两: 'two', 二: 'two', 三: 'three', 四: 'four', 五: 'five' };
// [mẫu chữ, hành động]. Xét từ trên xuống, mẫu khớp trước thắng.
const RULES = [
  [/^(你好|您好|你们好|大家好)|^.{0,4}[，,](你好|您好|你们好)/, { R: 'wave', smile: 1 }],
  [/再见|明天见|欢迎/, { R: 'wave' }],
  [/谢谢|感谢|感动/, { R: 'self', nod: 1.3 }],
  [/对不起|不好意思|抱歉|打扰/, { R: 'self', nod: 1.6 }],
  [/请进|请坐|请看|请跟|请拿|快进来|快坐/, { R: 'invite' }],
  [/头.{0,2}疼|发.{0,1}烧|没那么疼/, { R: 'head' }], [/咳/, { R: 'sip' }], [/肚子/, { R: 'belly' }], [/耳朵/, { R: 'ear' }],
  [/(很|太|极|觉得|点儿|更|多)冷|冻|零下/, { R: 'hug' }], [/生病|病了|不舒服|累/, { R: 'belly', shake: 0.5 }],
  [/(一|两|二|三|四|五)(个|家|口|位|条|只|本|张|件|杯|斤|次|块|双|瓶|套|种|年|天|名|辆|台|趟)/, (m) => ({ L: NUM[m[1]] })],
  [/第一(次|名|位)/, { R: 'one' }],
  [/好(吃|看|喝|听|玩|香)|漂亮|真棒|真好|不错|便宜|真快|好主意|没错|厉害|幸福|加油|支持/, { R: 'good', smile: 1 }],
  [/没(关系|问题|事)|别(客气|担心|着急|怕)|不(用|客气|行|可能|想|能|会|是|要|知道)|没有|没看|听不|忘/, { R: 'no', shake: 1 }],
  [/为什么|怎么(办|了|样)|什么|哪|谁|吗[？?]|呢[？?]|几|多少/, { R: 'open', tilt: 1 }],
  [/那(边|里|儿|家|个|只|条|位|座)|外(边|面)|前(边|面)|后(边|面)|旁边|附近|你(们)?看/, { R: '@there', eye: 'there' }],
  [/这(边|里|儿|些|个|家|只|条|件|张)|到处|周围/, { R: 'show', eye: 'room' }],
  [/觉得|想(一|想|起|到)?|记得|以为|可能|好像|应该|大概|打算/, { R: 'think' }],
  [/太|大大|很多|这么多|非常|特别|越来越|全|热闹/, { R: 'big' }], [/一点儿|小心|慢慢|小/, { R: 'small' }],
  [/吃|喝|尝/, { R: 'sip', table: 1 }],
  [/我们|咱们|大家|一起/, { R: 'open' }], [/我/, { R: 'self' }], [/你|您/, { R: 'invite' }],
];

/* cast: [{ name, side(-1|1), seat }]; lines: [{ cn, who: [chỉ số] }]; held: chỉ số → đang cầm đồ */
export function direct(cast, lines, spec, places) {
  const cues = lines.map(() => []), n = cast.length, idx = (s) => cast.findIndex((c) => c.name === s);
  const phoneOf = (i) => spec.phone && (spec.phone === 1 || spec.phone.includes(cast[i].name));
  lines.forEach((l, k) => {
    const who = l.who, out = cues[k]; if (!who.length) return;
    // Nói với ai: người được gọi tên, không thì người vừa nói, không thì người nói câu sau.
    const named = cast.findIndex((c, i) => !who.includes(i) && l.cn.slice(0, 7).includes(c.name.slice(-2)));
    const other = [lines[k - 1], lines[k + 1], lines[k - 2], lines[k + 2]].map((x) => x && x.who.find((i) => !who.includes(i))).find((x) => x !== undefined);
    const to = named >= 0 ? named : other !== undefined ? other : (who[0] + 1) % n;
    const face = phoneOf(who[0]) ? (spec.phone === 1 || cast[who[0]].side !== cast[to].side ? 'out' : to) : to;
    who.forEach((i) => out.push({ at: 0, who: i, eye: phoneOf(i) ? face : spec.drive === cast[i].name ? 'road' : to, L: 'base', R: 'base' }));
    cast.forEach((c, i) => { if (!who.includes(i)) out.push({ at: 0, who: i, eye: phoneOf(i) && face === 'out' ? 'out' : spec.drive === c.name ? 'road' : who[0], L: 'base', R: 'base' }); });

    /* Chia câu thành vế; mỗi vế tối đa một cử chỉ, cách nhau ít nhất 4 chữ */
    let last = -9, used = '', gestures = 0;
    for (const m of l.cn.matchAll(/[^，。！？；：、,.!?;:“”"《》\s]+[，。！？；：、,.!?;:”"]*/g)) {
      const part = m[0], at = m.index;
      if (/^(好|好的|好啊|好吧|对|是|是的|是啊|嗯|行|可以|没错|当然|明白)/.test(part)) who.forEach((i) => out.push({ at, who: i, nod: 1 }));
      if (at - last < 4) continue;
      let hit = null; for (const [re, act] of RULES) { const h = part.match(re); if (!h) continue; const a = typeof act === 'function' ? act(h) : act; if (a.table && !cast[who[0]].seat) continue; const id = a.R || a.L; if (id === used || (id === '@there' && phoneOf(who[0]))) continue; hit = { a, at: at + h.index, id }; break; }
      if (!hit) continue;
      last = at; used = hit.id; gestures++;
      who.forEach((i, w) => {
        const pose = hit.a.R || hit.a.L, c = { at: hit.at + w * 0.01, who: i, go: pose, nod: hit.a.nod, shake: hit.a.shake, smile: hit.a.smile, tilt: hit.a.tilt }; if (hit.a.eye && !phoneOf(i) && spec.drive !== cast[i].name) c.eye = spec.cat && /猫|它/.test(l.cn) ? 'cat' : hit.a.eye;
        out.push(c, { at: Math.max(at + part.length - 1, hit.at + 3), who: i, go: gestures % 2 && l.cn.length - at - part.length > 5 ? 'beat' : 'base', eye: phoneOf(i) ? face : spec.drive === cast[i].name ? 'road' : to });
      });
      if (hit.a.eye) cast.forEach((c, i) => { if (!who.includes(i) && !phoneOf(i) && spec.drive !== c.name) out.push({ at: hit.at + 1, who: i, eye: spec.cat && /猫|它/.test(l.cn) ? 'cat' : hit.a.eye }, { at: at + part.length, who: i, eye: who[0] }); });
    }
    /* Người nghe gật đầu theo dấu câu */
    [...l.cn.matchAll(/[。！？]/g)].forEach((m, j) => cast.forEach((c, i) => { if (!who.includes(i) && !(phoneOf(i) && face !== 'out') && (i + j + k) % 2 === 0) out.push({ at: m.index, who: i, nod: 0.8 }); }));

    /* Máy quay: mở bằng toàn cảnh, rồi cận người nói; câu dài thì đổi góc giữa chừng */
    const points = out.find((c) => c.eye === 'there' || c.eye === 'room' || c.eye === 'cat'), len = l.cn.length;
    const near = who.length > 1 ? 'wide' : `c${who[0]}`;
    out.push({ at: 0, who: who[0], shot: k === 0 || k === lines.length - 1 && len < 9 ? 'wide' : len < 5 && k % 2 ? 'mid' : near });
    if (k === 0 && len > 9) out.push({ at: Math.min(9, len - 4), who: who[0], shot: near });
    if (points && k) out.push({ at: points.at, who: who[0], shot: 'wide' }, { at: points.at + 7, who: who[0], shot: near });
    else if (len > 30) out.push({ at: Math.round(len * 0.45), who: who[0], shot: 'mid' }, { at: Math.round(len * 0.72), who: who[0], shot: near });
  });

  /* Đưa đồ và hành động viết tay */
  if (spec.give) {
    const [prop, a, b, k, on] = spec.give, at = Math.max(0, lines[k].cn.indexOf(on)), A = idx(a), B = idx(b);
    cues[0].push({ at: 0, who: A, prop }); if (k > 0) cues[k - 1].push({ at: Math.max(0, lines[k - 1].cn.length - 5), who: A, go: 'give', shot: 'wide', eye: B });
    cues[k].push({ at, who: A, prop: '', go: 'base' }, { at, who: B, prop, go: 'give', shot: 'wide' }, { at: at + 4, who: B, go: 'hold' });
  }
  (spec.x || []).forEach(([k, on, name, act]) => { const at = Math.max(0, lines[k].cn.indexOf(on)), who = idx(name), { keep, ...c } = act; if (keep) cues[k].forEach((q) => { if (q.who === who && q.at > at) { delete q.go; delete q.R; } }); cues[k].push({ at: at + 0.02, who, ...c }); });
  return cues;
}
