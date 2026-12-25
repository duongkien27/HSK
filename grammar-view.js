/* Bố cục phần giải thích ngữ pháp: tách đoạn văn trong data thành Ý nghĩa, Công thức, Cách dùng, Phân biệt, Lưu ý, Lỗi hay gặp.
   Chỉ sắp xếp lại lúc hiển thị, không bỏ chữ nào và không đổi data (AI chấm câu vẫn đọc nguyên văn). */
const GV_LABEL = /^(Công thức|Cấu trúc cơ bản|Cấu trúc|Lưu ý[^:.;,()]{0,40}|Lỗi hay gặp|Cẩn thận|Mẹo[^:.;()]{0,40}|Phân biệt[^:.;()]{0,40}|Quy tắc[^:.;()]{0,30}|Tổng kết[^:.;()]{0,40}|Hình thức nghi vấn[^:.;()]{0,20}|Cách trả lời|Mẫu hay gặp|Hay kết hợp|Ba tình huống hay dùng|Ba dạng hay gặp|Vị trí|Phủ định|Câu hỏi):\s*/;

/* Cắt theo dấu ở ngoài ngoặc. kind 'dot': hết câu; ';': vế liệt kê. Trả về các mảnh, nối lại vẫn đủ chữ. */
function gvSplit(text, kind) {
  const out = []; let depth = 0, from = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if ('(（['.includes(c)) depth++;
    else if (')）]'.includes(c)) depth = Math.max(0, depth - 1);
    if (depth) continue;
    let cut = false;
    if (kind === 'dot' && c === '…' && /^\s+(Công thức|Cấu trúc|Lưu ý)[^.:]{0,20}:/.test(text.slice(i + 1))) cut = true; else // mẫu câu kết thúc bằng "……", không có dấu chấm
    if (kind === ';') cut = c === ';' || c === '；';
    else if ('.。!?！？'.includes(c)) {
      const quote = /["”]/.test(text[i + 1] || '') ? 1 : 0, rest = text.slice(i + 1 + quote);
      const dots = /\.*$/.exec(text.slice(0, i + 1))[0].length; // "..." là chỗ trống trong mẫu câu, "...." mới là hết câu
      cut = !(dots === 2 || dots === 3) && (!rest || /^\s+["“'(]?[A-ZĐÀ-Ỹ0-9一-鿿"“]/.test(rest) || (c === '。' && /^\s/.test(rest)));
      if (cut) i += quote;
    }
    if (cut) { out.push(text.slice(from, i + 1).trim()); from = i + 1; }
  }
  out.push(text.slice(from).trim());
  return out.filter(Boolean);
}

/* [{ kind: 'mean'|'form'|'use'|'note'|'bad'|'zh', title, items: [câu] }] */
function grammarSections(text) {
  const secs = [], add = (kind, title, items) => {
    const last = secs[secs.length - 1];
    if (last && last.kind === kind && last.title === title) last.items.push(...items); else secs.push({ kind, title, items });
  };
  let after = false; // đã qua phần mở đầu
  gvSplit(text, 'dot').forEach((s) => {
    const letters = s.replace(/[^A-Za-zÀ-ỹ]/g, '').length, han = (s.match(/[一-鿿]/g) || []).length;
    if (!after && han > 12 && han > letters) { add('zh', '', [s]); return; }
    const m = GV_LABEL.exec(s);
    if (!m) {
      const last = secs[secs.length - 1];
      if (!after) add('mean', '', [s]);
      else if (last && /note|bad|diff/.test(last.kind)) last.items.push(s); // câu nối tiếp ý đang nói
      else add('use', 'Cách dùng', [s]);
      return;
    }
    after = true;
    const label = m[1], body = s.slice(m[0].length), items = gvSplit(body, ';');
    if (/^(Công thức|Cấu trúc)/.test(label)) add('form', 'Công thức', items);
    else if (/^(Lỗi|Cẩn thận)/.test(label)) add('bad', label, items);
    else if (/^Phân biệt/.test(label)) add('diff', label, items);
    else add('note', label, items);
  });
  return secs;
}

const GV_SHORT = { CN: 'chủ ngữ', TN: 'tân ngữ', BN: 'bổ ngữ', 'ĐT': 'động từ', TT: 'tính từ', DT: 'danh từ' };
const gvText = (s) => {
  const t = s.replace(/[;；]$/, '').trim().replace(/(?<![\p{L}])(CN|TN|BN|ĐT|TT|DT)(\d?)(?![\p{L}])/gu, (_, k, n) => GV_SHORT[k] + (n && ` ${n}`));
  return (/^[a-zđà-ỹ]/.test(t) ? t[0].toUpperCase() + t.slice(1) : t).replace(/[一-鿿][一-鿿、，…/（）()]*[一-鿿]|[一-鿿]/g, '<span class="hanzi">$&</span>');
};
/* Câu có "(1) … (2) …" thì mỗi ý một dòng. */
const gvLines = (items) => items.flatMap((s) => {
  const p = s.split(/(?:^|(?<=[\s:;]))(?=\([1-9]\)\s)/);
  return p.length > 2 ? p.map((x) => x.replace(/^\([1-9]\)\s*/, '').trim()).filter(Boolean) : [s];
});

function grammarExplainHtml(text) {
  const secs = grammarSections(text), pick = (...k) => secs.filter((s) => k.includes(s.kind));
  const list = (items) => { const l = gvLines(items); return l.length > 1 ? `<ul>${l.map((x) => `<li>${gvText(x)}</li>`).join('')}</ul>` : `<p>${gvText(l[0])}</p>`; };
  const top = pick('mean').map((s) => s.items.map((x) => { const l = gvLines([x]); return `<p>${gvText(l[0])}</p>` + (l.length > 1 ? `<ul>${l.slice(1).map((y) => `<li>${gvText(y)}</li>`).join('')}</ul>` : ''); }).join('')).join('')
    + pick('form').map((s) => `<div class="gv-form"><h4>${s.title}</h4>${s.items.map((x) => `<p>${gvText(x.replace(/\.$/, ''))}</p>`).join('')}</div>`).join('');
  const more = pick('use', 'diff', 'note', 'bad').map((s) => `<section class="gv-${s.kind}"><h4>${s.title}</h4>${list(s.items)}</section>`).join('')
    + pick('zh').map((s) => `<details class="gv-zh"><summary>Giải thích bằng tiếng Trung</summary><p class="hanzi">${s.items.join(' ')}</p></details>`).join('');
  return { top: `<div class="explain">${top}</div>`, more: more && `<div class="explain gv-more">${more}</div>` };
}
